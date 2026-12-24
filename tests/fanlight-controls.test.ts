import { describe, expect, it, vi } from 'vitest'
import SimpleFanLightAccessory from '../src/accessories/SimpleFanLight.accessory'
import {
  createMockCategories,
  createMockCharacteristic,
  createMockLogger,
  createMockPlatformAccessory,
  createMockService,
  createMockTuyaDevice,
} from './helpers'

// A whole accessory on mock HomeKit services, to check what reaches HomeKit and the device.
function registered(context: Record<string, unknown>, dps: Record<string, unknown>) {
  const device = createMockTuyaDevice({ name: 'Fan', type: 'fanlight', version: '3.3', ...context } as any)
  device.connected = true
  device.state = { ...dps } as any
  const accessory = createMockPlatformAccessory(context)
  const Characteristic = createMockCharacteristic()
  const Service = createMockService()
  const platform = {
    log: createMockLogger(),
    api: { hap: { Characteristic, Service, Categories: createMockCategories() } },
    registerPlatformAccessories: vi.fn(),
  }
  const fan = new SimpleFanLightAccessory(platform, accessory, device, false)
  fan._registerPlatformAccessory()
  fan._registerCharacteristics(dps as any)
  const brightness = accessory.getService(Service.Lightbulb).getCharacteristic(Characteristic.Brightness)
  const speed = accessory.getService(Service.Fan).getCharacteristic(Characteristic.RotationSpeed)
  return { fan, device, brightness, speed }
}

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

  it('reads a missing or non-numeric speed as 0', () => {
    const fan = accessory(3)
    expect(fan.convertRotationSpeedFromTuyaToHomeKit(undefined as unknown as number)).toBe(0)
    expect(fan.convertRotationSpeedFromTuyaToHomeKit('high')).toBe(0)
    expect(fan.convertRotationSpeedFromTuyaToHomeKit('2')).toBe(67)
  })

  it('preserves the default 1000-point device range', () => {
    const fan = accessory(6)
    expect(fan.convertBrightnessFromTuyaToHomeKit(1000)).toBe(100)
    expect(fan.convertBrightnessFromHomeKitToTuya(100)).toBe(1000)
  })
})

describe('FanLight on HomeKit', () => {
  const light100 = { useBrightness: true, minBrightness: 1, scaleBrightness: 100, maxSpeed: 6, useStrings: false }

  it('offers brightness as 0 to 100% in steps of 1', () => {
    const { brightness } = registered(light100, { '1': true, '3': 6, '9': true, '10': 100 })
    expect(brightness.setProps).toHaveBeenCalledWith({ minValue: 0, maxValue: 100, minStep: 1 })
  })

  it('shows a light at the top of a 1 to 100 range as 100%, at start and on change', () => {
    const { device, brightness } = registered(light100, { '1': true, '3': 6, '9': true, '10': 100 })
    expect(brightness.value).toBe(100)
    device.emit('change', { '10': 50 }, { '10': 50 })
    expect(brightness.value).toBe(50)
  })

  it('answers a HomeKit read with a percentage', () => {
    const { fan } = registered(light100, { '1': true, '3': 6, '9': true, '10': 100 })
    return new Promise<void>((resolve) => {
      fan.getBrightness((_err: unknown, value: unknown) => {
        expect(value).toBe(100)
        resolve()
      })
    })
  })

  it('writes the device value for a HomeKit percentage', () => {
    const { fan, device } = registered(light100, { '1': true, '3': 6, '9': true, '10': 100 })
    fan.setBrightness(50, () => {})
    expect(device.update).toHaveBeenLastCalledWith({ '10': 50 })
  })

  it('turns the light off at 0% instead of writing a brightness below the range', () => {
    const { fan, device } = registered(light100, { '1': true, '3': 6, '9': true, '10': 100 })
    fan.setBrightness(0, () => {})
    expect(device.update).toHaveBeenLastCalledWith({ '9': false })
  })

  it('keeps a light with no range configured on 1 to 1000', () => {
    const { fan, device, brightness } = registered(
      { useBrightness: true },
      { '1': true, '3': '3', '9': true, '10': 1000 },
    )
    expect(brightness.value).toBe(100)
    fan.setBrightness(100, () => {})
    expect(device.update).not.toHaveBeenCalled()
    fan.setBrightness(50, () => {})
    expect(device.update).toHaveBeenLastCalledWith({ '10': 495 })
  })

  it('writes a whole speed level, as a string when the device uses strings', () => {
    const { fan, device } = registered({ maxSpeed: 6, useStrings: true }, { '1': true, '3': '2', '9': false })
    fan.setSpeed(100, () => {})
    expect(device.update).toHaveBeenLastCalledWith({ '1': true, '3': '6' })
    fan.setSpeed(10, () => {})
    expect(device.update).toHaveBeenLastCalledWith({ '1': true, '3': '1' })
  })

  it('shows speed 0 for a device that has not reported one', () => {
    const { speed } = registered({ maxSpeed: 3 }, { '1': false })
    expect(speed.value).toBe(0)
  })
})
