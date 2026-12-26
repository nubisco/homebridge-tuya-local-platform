import BaseAccessory from './Base.accessory'
import type { DPSState, DPSValue, HomebridgeCallback } from '../types'

const BLINDS_OPENING = 'opening'
const BLINDS_CLOSING = 'closing'
const BLINDS_STOPPED = 'stopped'

const BLINDS_OPEN = 100
const BLINDS_CLOSED = 0

class SimpleBlindsAccessory extends BaseAccessory {
  static getCategory(Categories: any): number {
    return Categories.WINDOW_COVERING
  }

  dpBlindType!: number
  dpAction!: string
  OPEN_COMMAND!: string
  CLOSE_COMMAND!: string
  STOP_COMMAND!: string
  cmdStop!: string
  cmdOpen!: string
  cmdClose!: string
  duration!: number
  minPosition!: number
  assumedPosition!: number
  assumedState!: string
  changeTime!: number | false
  targetPosition!: number | false
  ignoreStopWhileMoving!: boolean
  changeTimeout?: ReturnType<typeof setTimeout>

  constructor(...props: any[]) {
    super(...props)
  }

  _registerPlatformAccessory(): void {
    const { Service } = this.hap
    this.accessory.addService(Service.WindowCovering, this.device.context.name)
    super._registerPlatformAccessory()
  }

  _registerCharacteristics(dps: DPSState): void {
    const { Service, Characteristic } = this.hap
    const service = this.accessory.getService(Service.WindowCovering)
    this._checkServiceName(service, this.device.context.name)
    this.dpBlindType = parseInt(this.device.context.dpBlindType) || 1
    this.dpAction = this._getCustomDP(this.device.context.dpAction) || '1'

    this.OPEN_COMMAND = ''
    this.CLOSE_COMMAND = ''
    this.STOP_COMMAND = ''

    if (this.dpBlindType === 1) {
      this.log.debug('Blinds Type 1 Selected')
      this.OPEN_COMMAND = 'open'
      this.CLOSE_COMMAND = 'close'
      this.STOP_COMMAND = 'stop'
    } else if (this.dpBlindType === 2) {
      this.log.debug('Blinds Type 2 Detected')
      this.OPEN_COMMAND = 'on'
      this.CLOSE_COMMAND = 'off'
      this.STOP_COMMAND = 'stop'
    } else if (this.dpBlindType === 3) {
      this.log.debug('Blinds Type 3 Selected')
      this.OPEN_COMMAND = '1'
      this.CLOSE_COMMAND = '2'
      this.STOP_COMMAND = '3'
    }

    let _cmdOpen = this.OPEN_COMMAND
    if (this.device.context.cmdOpen) {
      _cmdOpen = ('' + this.device.context.cmdOpen).trim()
    }
    let _cmdClose = this.CLOSE_COMMAND
    if (this.device.context.cmdClose) {
      _cmdClose = ('' + this.device.context.cmdClose).trim()
    }
    let _cmdStop = this.STOP_COMMAND
    if (this.device.context.cmdStop) {
      _cmdStop = ('' + this.device.context.cmdStop).trim()
    }

    this.cmdStop = _cmdStop
    this.cmdOpen = _cmdOpen
    this.cmdClose = _cmdClose
    if (this.device.context.flipState) {
      this.cmdOpen = _cmdClose
      this.cmdClose = _cmdOpen
    }

    this.ignoreStopWhileMoving = !!this.device.context.ignoreStopWhileMoving

    this.duration = parseInt(this.device.context.timeToOpen) || 45
    let endingDuration = parseInt(this.device.context.timeToTighten) || 0
    if (endingDuration >= this.duration) {
      this.log.warn(
        `${this.device.context.name}: timeToTighten (${endingDuration}s) must be less than timeToOpen (${this.duration}s); ignoring it`,
      )
      endingDuration = 0
    }
    this.minPosition = endingDuration
      ? Math.round((endingDuration * -100) / (this.duration - endingDuration))
      : BLINDS_CLOSED

    this.assumedPosition = dps[this.dpAction] === this.cmdClose ? this.minPosition : BLINDS_OPEN
    this.assumedState = BLINDS_STOPPED
    this.changeTime = this.targetPosition = false

    const characteristicCurrentPosition = service
      .getCharacteristic(Characteristic.CurrentPosition)
      .updateValue(this._getCurrentPosition(dps[this.dpAction]))
      .on('get', this.getCurrentPosition.bind(this))

    const characteristicTargetPosition = service
      .getCharacteristic(Characteristic.TargetPosition)
      .updateValue(this._getTargetPosition(dps[this.dpAction]))
      .on('get', this.getTargetPosition.bind(this))
      .on('set', this.setTargetPosition.bind(this))

    const characteristicPositionState = service
      .getCharacteristic(Characteristic.PositionState)
      .updateValue(this._getPositionState())
      .on('get', this.getPositionState.bind(this))

    this.device.on('change', (changes: DPSState) => {
      this.log.debug('[TuyaAccessory] Blinds saw change to ' + changes[this.dpAction])
      if (changes.hasOwnProperty(this.dpAction)) {
        switch (changes[this.dpAction]) {
          case this.cmdOpen:
            this.assumedState = BLINDS_OPENING
            characteristicPositionState.updateValue(Characteristic.PositionState.INCREASING)

            if (this.targetPosition === false || this.targetPosition === BLINDS_OPEN) {
              this.targetPosition = false

              const durationToOpen = Math.abs(this.assumedPosition - BLINDS_OPEN) * this.duration * 10
              // Back-date the start by the distance already travelled, as setTargetPosition() does
              this.changeTime = Date.now() - Math.abs(this.assumedPosition - this.minPosition) * this.duration * 10

              this.log.debug('[TuyaAccessory] Blinds will be marked open in ' + durationToOpen + 'ms')

              if (this.changeTimeout) clearTimeout(this.changeTimeout)
              this.changeTimeout = setTimeout(() => {
                characteristicCurrentPosition.updateValue(BLINDS_OPEN)
                characteristicPositionState.updateValue(Characteristic.PositionState.STOPPED)
                this.changeTime = false
                this.assumedPosition = BLINDS_OPEN
                this.assumedState = BLINDS_STOPPED
                this.log.debug('[TuyaAccessory] Blinds marked open')
              }, durationToOpen)
            }
            break

          case this.cmdClose:
            this.assumedState = BLINDS_CLOSING
            characteristicPositionState.updateValue(Characteristic.PositionState.DECREASING)

            if (this.targetPosition === false || this.targetPosition === BLINDS_CLOSED) {
              this.targetPosition = false

              const durationToClose = Math.abs(this.assumedPosition - BLINDS_CLOSED) * this.duration * 10
              // Back-date the start by the distance already travelled, as setTargetPosition() does
              this.changeTime = Date.now() - Math.abs(this.assumedPosition - BLINDS_OPEN) * this.duration * 10

              this.log.debug('[TuyaAccessory] Blinds will be marked closed in ' + durationToClose + 'ms')

              if (this.changeTimeout) clearTimeout(this.changeTimeout)
              this.changeTimeout = setTimeout(() => {
                characteristicCurrentPosition.updateValue(BLINDS_CLOSED)
                characteristicPositionState.updateValue(Characteristic.PositionState.STOPPED)
                this.changeTime = false
                this.assumedPosition = this.minPosition
                this.assumedState = BLINDS_STOPPED
                this.log.debug('[TuyaAccessory] Blinds marked closed')
              }, durationToClose)
            }
            break

          case this.cmdStop: {
            if (this.ignoreStopWhileMoving && this.assumedState !== BLINDS_STOPPED) {
              // Some devices report "stop" a few seconds after every command while the motor
              // is still running; the movement timers end the move instead.
              this.log.debug('[TuyaAccessory] Blinds ignoring reported stop while moving')
              break
            }

            if (this.changeTimeout) clearTimeout(this.changeTimeout)

            this.log.debug(
              '[TuyaAccessory] Blinds last change was ' +
                this.changeTime +
                '; ' +
                (Date.now() - (this.changeTime as number)) +
                'ms ago',
            )

            if (this.changeTime) {
              const disposition = (Date.now() - (this.changeTime as number)) / (10 * this.duration)
              if (this.assumedState === BLINDS_CLOSING) {
                this.assumedPosition = BLINDS_OPEN - disposition
              } else {
                this.assumedPosition = this.minPosition + disposition
              }
            }

            this.assumedPosition = Math.min(BLINDS_OPEN, Math.max(this.minPosition, this.assumedPosition))
            const adjustedPosition = Math.min(BLINDS_OPEN, Math.max(BLINDS_CLOSED, Math.round(this.assumedPosition)))
            characteristicCurrentPosition.updateValue(adjustedPosition)
            characteristicTargetPosition.updateValue(adjustedPosition)
            characteristicPositionState.updateValue(Characteristic.PositionState.STOPPED)
            this.log.debug(
              '[TuyaAccessory] Blinds marked stopped at ' +
                adjustedPosition +
                '; assumed to be at ' +
                this.assumedPosition,
            )

            this.changeTime = this.targetPosition = false
            this.assumedState = BLINDS_STOPPED
            break
          }
        }
      }
    })
  }

  getCurrentPosition(callback: HomebridgeCallback): void {
    this.getState(this.dpAction, (err: Error | null, dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this._getCurrentPosition(dp))
    })
  }

  _getCurrentPosition(dp: DPSValue): number {
    switch (dp) {
      case this.cmdOpen:
        return BLINDS_OPEN
      case this.cmdClose:
        return BLINDS_CLOSED
      default:
        return Math.max(BLINDS_CLOSED, Math.round(this.assumedPosition))
    }
  }

  getTargetPosition(callback: HomebridgeCallback): void {
    this.getState(this.dpAction, (err: Error | null, dp: DPSValue) => {
      if (err) return callback(err)
      callback(null, this._getTargetPosition(dp))
    })
  }

  _getTargetPosition(dp: DPSValue): number {
    switch (dp) {
      case this.cmdOpen:
        return BLINDS_OPEN
      case this.cmdClose:
        return BLINDS_CLOSED
      default:
        return Math.max(BLINDS_CLOSED, Math.round(this.assumedPosition))
    }
  }

  setTargetPosition(value: DPSValue, callback: HomebridgeCallback): void {
    const numValue = value as number
    this.log.debug('[TuyaAccessory] Blinds asked to move from ' + this.assumedPosition + ' to ' + numValue)

    if (this.changeTimeout) clearTimeout(this.changeTimeout)
    this.targetPosition = numValue

    if (this.changeTime !== false) {
      this.log.debug(
        '[TuyaAccessory] Blinds ' +
          (this.assumedState === BLINDS_CLOSING ? 'closing' : 'opening') +
          ' had started ' +
          this.changeTime +
          '; ' +
          (Date.now() - (this.changeTime as number)) +
          'ms ago',
      )
      const disposition = (Date.now() - (this.changeTime as number)) / (10 * this.duration)
      if (this.assumedState === BLINDS_CLOSING) {
        this.assumedPosition = BLINDS_OPEN - disposition
      } else {
        this.assumedPosition = this.minPosition + disposition
      }
      this.log.debug("[TuyaAccessory] Blinds' adjusted assumedPosition is " + this.assumedPosition)
    }

    const duration = Math.abs(this.assumedPosition - numValue) * this.duration * 10

    if (Math.abs(numValue - this.assumedPosition) < 1) {
      return this.setState(this.dpAction, this.cmdStop, callback)
    } else if (numValue > this.assumedPosition) {
      this.assumedState = BLINDS_OPENING
      this.setState(this.dpAction, this.cmdOpen, callback)
      this.changeTime = Date.now() - Math.abs(this.assumedPosition - this.minPosition) * this.duration * 10
    } else {
      this.assumedState = BLINDS_CLOSING
      this.setState(this.dpAction, this.cmdClose, callback)
      this.changeTime = Date.now() - Math.abs(this.assumedPosition - BLINDS_OPEN) * this.duration * 10
    }

    if (numValue !== BLINDS_OPEN && numValue !== BLINDS_CLOSED) {
      this.log.debug('[TuyaAccessory] Blinds will stop in ' + duration + 'ms')
      this.log.debug(
        '[TuyaAccessory] Blinds assumed started ' +
          this.changeTime +
          '; ' +
          (Date.now() - (this.changeTime as number)) +
          'ms ago',
      )
      this.changeTimeout = setTimeout(() => {
        this.log.debug('[TuyaAccessory] Blinds asked to stop')
        this._markStopped(numValue)
        // Not setState(): it skips values equal to the cached state, and a device that already
        // reported "stop" while still moving would never receive the command.
        if (this.device.connected) this.device.update({ [this.dpAction]: this.cmdStop })
      }, duration)
    }
  }

  _markStopped(position: number): void {
    const { Service, Characteristic } = this.hap
    const service = this.accessory.getService(Service.WindowCovering)
    this.assumedPosition = position
    this.assumedState = BLINDS_STOPPED
    this.changeTime = this.targetPosition = false
    service.getCharacteristic(Characteristic.CurrentPosition).updateValue(position)
    service.getCharacteristic(Characteristic.TargetPosition).updateValue(position)
    service.getCharacteristic(Characteristic.PositionState).updateValue(Characteristic.PositionState.STOPPED)
  }

  getPositionState(callback: HomebridgeCallback): void {
    const state = this._getPositionState()
    process.nextTick(() => {
      callback(null, state)
    })
  }

  _getPositionState(): number {
    const { Characteristic } = this.hap

    switch (this.assumedState) {
      case BLINDS_OPENING:
        return Characteristic.PositionState.INCREASING
      case BLINDS_CLOSING:
        return Characteristic.PositionState.DECREASING
      default:
        return Characteristic.PositionState.STOPPED
    }
  }
}

export default SimpleBlindsAccessory
