/* eslint-env mocha */

const expect = require('expect')
const mcData = require('minecraft-data')
const Block = require('prismarine-block')
const { Vec3 } = require('vec3')
const { Physics, PlayerState } = require('prismarine-physics')
const { createJavaMath } = require('../lib/javaMath')

describe('Java Mth compatibility', () => {
  const entityYawForJavaMinus45Degrees = Math.PI * 5 / 4

  function createFixture (version, control) {
    const data = mcData(version)
    const VersionBlock = Block(version)
    const world = {
      getBlock: (pos) => {
        const type = pos.y < 60 ? data.blocksByName.stone.id : data.blocksByName.air.id
        const block = new VersionBlock(type, 0, 0)
        block.position = pos
        return block
      }
    }
    const bot = {
      entity: {
        position: new Vec3(0, 60, 0),
        velocity: new Vec3(0, 0, 0),
        onGround: true,
        isInWater: false,
        isInLava: false,
        isInWeb: false,
        isCollidedHorizontally: false,
        isCollidedVertically: false,
        elytraFlying: false,
        yaw: entityYawForJavaMinus45Degrees,
        pitch: 0,
        effects: {}
      },
      jumpTicks: 0,
      jumpQueued: false,
      fireworkRocketDuration: 0,
      version,
      inventory: { slots: [] }
    }
    const physics = Physics(data, world)
    const state = new PlayerState(bot, control)
    physics.simulatePlayer(state, world).apply(bot)
    return bot
  }

  it('preserves the existing trigonometry through Minecraft 1.21.10', () => {
    const javaMath = createJavaMath(mcData('1.21.10'))
    const direction = javaMath.movementDirection(entityYawForJavaMinus45Degrees)

    expect(direction.sin).toBeCloseTo(-Math.SQRT1_2, 15)
    expect(direction.cos).toBeCloseTo(Math.SQRT1_2, 15)
  })

  it('uses the adjacent cosine table entry selected by Minecraft 1.21.11', () => {
    const javaMath = createJavaMath(mcData('1.21.11'))
    const direction = javaMath.movementDirection(entityYawForJavaMinus45Degrees)

    expect(direction.sin).toBe(-0.7071067690849304)
    expect(direction.cos).toBe(0.7070389986038208)
  })

  it('uses the updated values for normal movement in Minecraft 1.21.11', () => {
    const bot = createFixture('1.21.11', {
      forward: true,
      back: false,
      left: false,
      right: false,
      jump: false,
      sprint: false,
      sneak: false
    })

    expect(bot.entity.position.x - bot.entity.position.z).toBeGreaterThan(0.000005)
  })

  it('keeps normal movement unchanged in Minecraft 1.21.10', () => {
    const bot = createFixture('1.21.10', {
      forward: true,
      back: false,
      left: false,
      right: false,
      jump: false,
      sprint: false,
      sneak: false
    })

    expect(bot.entity.position.x).toBeCloseTo(bot.entity.position.z, 14)
  })

  it('uses the updated values for sprint jumping in Minecraft 1.21.11', () => {
    const bot = createFixture('1.21.11', {
      forward: false,
      back: false,
      left: false,
      right: false,
      jump: true,
      sprint: true,
      sneak: false
    })

    expect(bot.entity.position.x).toBeCloseTo(0.7071067690849304 * 0.2, 14)
    expect(bot.entity.position.z).toBeCloseTo(0.7070389986038208 * 0.2, 14)
  })
})
