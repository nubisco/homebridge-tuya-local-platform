import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import SimpleBlindsAccessory from '../src/accessories/SimpleBlinds.accessory'
import {
  createMockLogger,
  createMockTuyaDevice,
  createMockPlatformAccessory,
  createMockCharacteristic,
  createMockService,
  createMockCategories,
} from './helpers'

const PositionState = { UUID: 'position-state', DECREASING: 0, INCREASING: 1, STOPPED: 2 }

function createBlinds(contextOverrides: Record<string, unknown> = {}, initialDps = { '1': 'stop' }) {
  const device = createMockTuyaDevice({
    name: 'Test Blinds',
    type: 'simpleblinds',
    version: '3.4',
    timeToOpen: 20,
    ...contextOverrides,
  } as any)
  device.connected = true

  const accessory = createMockPlatformAccessory(contextOverrides)
  const log = createMockLogger()
  const Characteristic = {
    ...createMockCharacteristic(),
    CurrentPosition: 'current-position',
    TargetPosition: 'target-position',
    PositionState,
  }
  const Service = { ...createMockService(), WindowCovering: { UUID: 'window-covering-uuid' } }

  const platform = {
    log,
    api: { hap: { Characteristic, Service, Categories: createMockCategories() } },
    registerPlatformAccessories: vi.fn(),
  }

  const blinds = new SimpleBlindsAccessory(platform, accessory, device, true)

  // The first 'change' from the device triggers characteristic registration
  device.state = { ...initialDps }
  device.emit('change', {})

  const service = accessory.getService(Service.WindowCovering)
  const current = () => service.getCharacteristic(Characteristic.CurrentPosition).value
  const target = () => service.getCharacteristic(Characteristic.TargetPosition).value
  const positionState = () => service.getCharacteristic(PositionState).value

  /** Simulate the device reporting a new value for the action DP */
  const report = (value: string) => {
    device.state['1'] = value
    device.emit('change', { '1': value })
  }

  return { blinds, device, log, current, target, positionState, report }
}

describe('SimpleBlindsAccessory', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns WINDOW_COVERING category', () => {
    expect(SimpleBlindsAccessory.getCategory(createMockCategories())).toBe(14)
  })

  describe('position tracking when the device reports movement', () => {
    it('stops halfway when closing from fully open', () => {
      const { report, current, target, positionState } = createBlinds()
      expect(current()).toBe(100)

      report('close')
      vi.advanceTimersByTime(10_000)
      report('stop')

      expect(current()).toBe(50)
      expect(target()).toBe(50)
      expect(positionState()).toBe(PositionState.STOPPED)
    })

    it('stops halfway when opening from fully closed', () => {
      const { report, current } = createBlinds({}, { '1': 'close' })
      expect(current()).toBe(0)

      report('open')
      vi.advanceTimersByTime(10_000)
      report('stop')

      expect(current()).toBe(50)
    })

    it('continues from a partial position', () => {
      const { report, current } = createBlinds()

      report('close')
      vi.advanceTimersByTime(10_000)
      report('stop')
      expect(current()).toBe(50)

      report('open')
      vi.advanceTimersByTime(5_000)
      report('stop')
      expect(current()).toBe(75)
    })

    it('marks the blinds open once the full travel time has elapsed', () => {
      const { report, current } = createBlinds({}, { '1': 'close' })

      report('open')
      vi.advanceTimersByTime(20_000)

      expect(current()).toBe(100)
    })

    it('never reports a position above 100', () => {
      const { blinds, report, current, target } = createBlinds({}, { '1': 'close' })

      // A stop that arrives after more than a full travel time of movement
      blinds.assumedState = 'opening'
      blinds.changeTime = Date.now() - 25_000
      report('stop')

      expect(current()).toBe(100)
      expect(target()).toBe(100)
      expect(blinds.assumedPosition).toBe(100)
    })
  })

  describe('timeToTighten', () => {
    it('ignores timeToTighten when it is not less than timeToOpen', () => {
      const { blinds, log } = createBlinds({ timeToOpen: 20, timeToTighten: 20 })

      expect(blinds.minPosition).toBe(0)
      expect(Number.isFinite(blinds.minPosition)).toBe(true)
      expect(log.warn).toHaveBeenCalledWith(expect.stringContaining('timeToTighten'))
    })

    it('uses timeToTighten when it is less than timeToOpen', () => {
      const { blinds, log } = createBlinds({ timeToOpen: 20, timeToTighten: 4 })

      expect(blinds.minPosition).toBe(-25)
      expect(log.warn).not.toHaveBeenCalled()
    })
  })
})
