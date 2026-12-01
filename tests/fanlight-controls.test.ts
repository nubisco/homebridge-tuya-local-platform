import { describe, expect, it } from 'vitest'
import SimpleFanLightAccessory from '../src/accessories/SimpleFanLight.accessory'

function accessory(maxSpeed: number, context: Record<string, number> = {}) {
  const fan = Object.create(SimpleFanLightAccessory.prototype) as SimpleFanLightAccessory
  fan.maxSpeed = maxSpeed
  Object.defineProperty(fan, 'device', { value: { context } })
  return fan
}

describe('FanLight conversions', () => {
  it.each([3, 5, 6])('round-trips all %i speed levels', (maxSpeed) => {
    const fan = accessory(maxSpeed)
    for (let speed = 1; speed <= maxSpeed; speed++) {
      const percent = fan.convertRotationSpeedFromTuyaToHomeKit(speed)
      expect(fan.convertRotationSpeedFromHomeKitToTuya(percent)).toBe(speed)
    }
    expect(fan.convertRotationSpeedFromHomeKitToTuya(0)).toBe(0)
    expect(fan.convertRotationSpeedFromHomeKitToTuya(1)).toBe(1)
    expect(fan.convertRotationSpeedFromHomeKitToTuya(100)).toBe(maxSpeed)
    expect(fan.convertRotationSpeedFromHomeKitToTuya(110)).toBe(maxSpeed)
  })

  it.each([
    [1, 100],
    [10, 1000],
    [27, 255],
  ])('maps brightness range %i–%i to HomeKit percentages', (min, max) => {
    const fan = accessory(6, { minBrightness: min, scaleBrightness: max })
    expect(fan.convertBrightnessFromTuyaToHomeKit(min)).toBe(1)
    expect(fan.convertBrightnessFromTuyaToHomeKit(max)).toBe(100)
    expect(fan.convertBrightnessFromHomeKitToTuya(1)).toBe(min)
    expect(fan.convertBrightnessFromHomeKitToTuya(100)).toBe(max)
    expect(fan.convertBrightnessFromTuyaToHomeKit(fan.convertBrightnessFromHomeKitToTuya(50))).toBe(50)
  })

  it('preserves the default 1000-point device range', () => {
    const fan = accessory(6)
    expect(fan.convertBrightnessFromTuyaToHomeKit(1000)).toBe(100)
    expect(fan.convertBrightnessFromHomeKitToTuya(100)).toBe(1000)
  })
})
