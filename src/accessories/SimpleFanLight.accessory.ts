import BaseAccessory from './Base.accessory'
import type { DPSState, DPSValue, HomebridgeCallback } from '../types'

class SimpleFanLightAccessory extends BaseAccessory {
  static getCategory(Categories: any): number {
    return Categories.FAN
  }

  dpFanOn!: string
  dpRotationSpeed!: string
  dpLightOn!: string
  dpBrightness!: string
  useLight!: boolean
  useBrightness!: boolean
  maxSpeed!: number
  fanDefaultSpeed!: number
  fanCurrentSpeed!: number
  useStrings!: boolean

  constructor(...props: any[]) {
    super(...props)
  }

  _registerPlatformAccessory(): void {
    const { Service } = this.hap
    this.accessory.addService(Service.Fan, this.device.context.name)
    this.accessory.addService(Service.Lightbulb, this.device.context.name + ' Light')
    super._registerPlatformAccessory()
  }

  _registerCharacteristics(dps: DPSState): void {
    const { Service, Characteristic } = this.hap
    const serviceFan = this.accessory.getService(Service.Fan)
    const serviceLightbulb = this.accessory.getService(Service.Lightbulb)
    this._checkServiceName(serviceFan, this.device.context.name)
    this._checkServiceName(serviceLightbulb, this.device.context.name + ' Light')
    this.dpFanOn = this._getCustomDP(this.device.context.dpFanOn) || '1'
    this.dpRotationSpeed = this._getCustomDP(this.device.context.dpRotationSpeed) || '3'
    this.dpLightOn = this._getCustomDP(this.device.context.dpLightOn) || '9'
    this.dpBrightness = this._getCustomDP(this.device.context.dpBrightness) || '10'
    this.useLight = this._coerceBoolean(this.device.context.useLight, true)
    this.useBrightness = this._coerceBoolean(this.device.context.useBrightness, false)
    this.maxSpeed = parseInt(this.device.context.maxSpeed) || 3
    this.fanDefaultSpeed = parseInt(this.device.context.fanDefaultSpeed) || 1
    this.fanCurrentSpeed = 0
    this.useStrings = this._coerceBoolean(this.device.context.useStrings, true)

    const characteristicFanOn = serviceFan
      .getCharacteristic(Characteristic.On)
      .updateValue(this._getFanOn(dps[this.dpFanOn]))
      .on('get', this.getFanOn.bind(this))
      .on('set', this.setFanOn.bind(this))

    const characteristicRotationSpeed = serviceFan
      .getCharacteristic(Characteristic.RotationSpeed)
      .setProps({
        minValue: 0,
        maxValue: 100,
        minStep: 1,
      })
      .updateValue(this.convertRotationSpeedFromTuyaToHomeKit(Number(dps[this.dpRotationSpeed])))
      .on('get', this.getSpeed.bind(this))
      .on('set', this.setSpeed.bind(this))

    let characteristicLightOn: any
    let characteristicBrightness: any
    if (this.useLight) {
      characteristicLightOn = serviceLightbulb
        .getCharacteristic(Characteristic.On)
        .updateValue(this._getLightOn(dps[this.dpLightOn]))
        .on('get', this.getLightOn.bind(this))
        .on('set', this.setLightOn.bind(this))

      if (this.useBrightness) {
        characteristicBrightness = serviceLightbulb
          .getCharacteristic(Characteristic.Brightness)
          .setProps({
            minValue: 0,
            maxValue: 100,
            minStep: 1,
          })
          .updateValue(this._getBrightness(dps[this.dpBrightness]))
          .on('get', this.getBrightness.bind(this))
          .on('set', this.setBrightness.bind(this))
      }
    }

    this.device.on('change', (changes: DPSState, state: DPSState) => {
      if (changes.hasOwnProperty(this.dpFanOn) && characteristicFanOn.value !== changes[this.dpFanOn])
        characteristicFanOn.updateValue(changes[this.dpFanOn])

      if (
        changes.hasOwnProperty(this.dpRotationSpeed) &&
        this.convertRotationSpeedFromHomeKitToTuya(characteristicRotationSpeed.value as number) !==
          changes[this.dpRotationSpeed]
      )
        characteristicRotationSpeed.updateValue(
          this.convertRotationSpeedFromTuyaToHomeKit(Number(changes[this.dpRotationSpeed])),
        )

      if (
        changes.hasOwnProperty(this.dpLightOn) &&
        characteristicLightOn &&
        characteristicLightOn.value !== changes[this.dpLightOn]
      )
        characteristicLightOn.updateValue(changes[this.dpLightOn])

      if (
        changes.hasOwnProperty(this.dpBrightness) &&
        characteristicBrightness &&
        characteristicBrightness.value !== this._getBrightness(changes[this.dpBrightness])
      )
        characteristicBrightness.updateValue(this._getBrightness(changes[this.dpBrightness]))

      this.log.debug('SimpleFanLight changed: ' + JSON.stringify(state))
    })
  }

  getFanOn(callback: HomebridgeCallback): void {
    this.getState(this.dpFanOn, (err: Error | null, dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this._getFanOn(dp))
    })
  }

  _getFanOn(dp: DPSValue): DPSValue {
    return dp
  }

  setFanOn(value: DPSValue, callback: HomebridgeCallback): void {
    if (value == false) {
      this.fanCurrentSpeed = 0
      return this.setState(this.dpFanOn, false, callback)
    } else {
      if (this.fanCurrentSpeed === 0) {
        if (this.useStrings) {
          return this.setMultiStateLegacy(
            { [this.dpFanOn]: value, [this.dpRotationSpeed]: this.fanDefaultSpeed.toString() },
            callback,
          )
        } else {
          return this.setMultiStateLegacy(
            { [this.dpFanOn]: value, [this.dpRotationSpeed]: this.fanDefaultSpeed },
            callback,
          )
        }
      } else {
        if (this.useStrings) {
          return this.setMultiStateLegacy(
            { [this.dpFanOn]: value, [this.dpRotationSpeed]: this.fanCurrentSpeed.toString() },
            callback,
          )
        } else {
          return this.setMultiStateLegacy(
            { [this.dpFanOn]: value, [this.dpRotationSpeed]: this.fanCurrentSpeed },
            callback,
          )
        }
      }
    }
  }

  convertRotationSpeedFromHomeKitToTuya(value: number): number {
    if (value <= 0) return 0
    return Math.max(1, Math.min(this.maxSpeed, Math.round((value * this.maxSpeed) / 100)))
  }

  convertRotationSpeedFromTuyaToHomeKit(value: number | string): number {
    // A device that has not reported its speed yet gives undefined, which must read as 0, not NaN.
    const speed = Number(value)
    if (!Number.isFinite(speed)) return 0
    return Math.max(0, Math.min(100, Math.round((speed * 100) / this.maxSpeed)))
  }

  getSpeed(callback: HomebridgeCallback): void {
    this.getState(this.dpRotationSpeed, (err: Error | null, _dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this.convertRotationSpeedFromTuyaToHomeKit(Number(this.device.state[this.dpRotationSpeed])))
    })
  }

  setSpeed(value: DPSValue, callback: HomebridgeCallback): void {
    if (value === 0) {
      if (this.useStrings) {
        return this.setMultiStateLegacy(
          { [this.dpFanOn]: false, [this.dpRotationSpeed]: this.fanDefaultSpeed.toString() },
          callback,
        )
      } else {
        return this.setMultiStateLegacy(
          { [this.dpFanOn]: false, [this.dpRotationSpeed]: this.fanDefaultSpeed },
          callback,
        )
      }
    } else {
      this.fanCurrentSpeed = this.convertRotationSpeedFromHomeKitToTuya(Number(value)) as number
      if (this.useStrings) {
        return this.setMultiStateLegacy(
          {
            [this.dpFanOn]: true,
            [this.dpRotationSpeed]: (this.convertRotationSpeedFromHomeKitToTuya(Number(value)) as number).toString(),
          },
          callback,
        )
      } else {
        return this.setMultiStateLegacy(
          { [this.dpFanOn]: true, [this.dpRotationSpeed]: this.convertRotationSpeedFromHomeKitToTuya(Number(value)) },
          callback,
        )
      }
    }
  }

  getLightOn(callback: HomebridgeCallback): void {
    this.getState(this.dpLightOn, (err: Error | null, dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this._getLightOn(dp))
    })
  }

  _getLightOn(dp: DPSValue): DPSValue {
    return dp
  }

  setLightOn(value: DPSValue, callback: HomebridgeCallback): void {
    return this.setState(this.dpLightOn, value, callback)
  }

  getBrightness(callback: HomebridgeCallback): void {
    this.getState(this.dpBrightness, (err: Error | null, dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this._getBrightness(dp))
    })
  }

  _getBrightness(dp: DPSValue): number {
    return this.convertBrightnessFromTuyaToHomeKit(Number(dp))
  }

  // Preserve the historical FanLight device range unless explicitly configured.
  private getBrightnessRange(): { min: number; max: number } {
    const min = Number(this.device.context.minBrightness ?? 1)
    const max = Number(this.device.context.scaleBrightness ?? 1000)
    return Number.isFinite(min) && Number.isFinite(max) && min >= 0 && max > min ? { min, max } : { min: 1, max: 1000 }
  }

  convertBrightnessFromTuyaToHomeKit(value: number | string): number {
    const { min, max } = this.getBrightnessRange()
    if (!Number.isFinite(Number(value)) || Number(value) <= 0) return 0
    return Math.max(1, Math.min(100, Math.round(1 + (99 * (Number(value) - min)) / (max - min))))
  }

  convertBrightnessFromHomeKitToTuya(value: number): number {
    const { min, max } = this.getBrightnessRange()
    return Math.round(min + ((Math.max(1, Math.min(100, value)) - 1) * (max - min)) / 99)
  }

  setBrightness(value: DPSValue, callback: HomebridgeCallback): void {
    if (Number(value) <= 0) return this.setState(this.dpLightOn, false, callback)
    return this.setState(this.dpBrightness, this.convertBrightnessFromHomeKitToTuya(Number(value)), callback)
  }
}

export default SimpleFanLightAccessory
