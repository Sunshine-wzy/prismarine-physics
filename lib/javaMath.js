const UPDATED_MTH_PROTOCOL_VERSION = 774 // Minecraft 1.21.11
const SIN_QUANTIZATION = 65536
const SIN_MASK = SIN_QUANTIZATION - 1
const COS_OFFSET = SIN_QUANTIZATION / 4
const SIN_SCALE = 10430.378350470453
const DEG_TO_RAD = Math.fround(0.017453292)
const RAD_TO_DEG = 180 / Math.PI

let sinTable
function getSinTable () {
  if (sinTable) return sinTable

  sinTable = new Float32Array(SIN_QUANTIZATION)
  for (let i = 0; i < sinTable.length; i++) {
    sinTable[i] = Math.sin(i / SIN_SCALE)
  }
  return sinTable
}

function mthSin (value) {
  return getSinTable()[Math.trunc(value * SIN_SCALE) & SIN_MASK]
}

function mthCos (value) {
  return getSinTable()[Math.trunc(value * SIN_SCALE + COS_OFFSET) & SIN_MASK]
}

function toJavaRadians (degrees) {
  return Math.fround(Math.fround(degrees) * DEG_TO_RAD)
}

function createJavaMath (mcData) {
  // In 1.21.11 Mth.sin/cos changed from float input and scaling to double.
  // getInputVector and jumpFromGround still round yaw and DEG_TO_RAD as floats
  // before the lookup, which can select an adjacent table entry.
  const usesUpdatedMth = mcData.version.version >= UPDATED_MTH_PROTOCOL_VERSION

  function movementDirection (entityYaw) {
    if (!usesUpdatedMth) {
      const yaw = Math.PI - entityYaw
      return { sin: Math.sin(yaw), cos: Math.cos(yaw) }
    }

    const yaw = toJavaRadians((Math.PI - entityYaw) * RAD_TO_DEG)
    return { sin: mthSin(yaw), cos: mthCos(yaw) }
  }

  return { movementDirection }
}

module.exports = { createJavaMath }
