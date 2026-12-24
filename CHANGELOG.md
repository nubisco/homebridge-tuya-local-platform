## [2.1.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.1.0...v2.1.1) (2026-12-24)

### Bug Fixes

- **fanlight:** correct brightness scaling and fan speed conversion ([#57](https://github.com/nubisco/homebridge-tuya-local-platform/issues/57)) ([d7376c3](https://github.com/nubisco/homebridge-tuya-local-platform/commit/d7376c35e02ce2fc76b6617409a6f8899ec12a03))

# [2.1.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.5...v2.1.0) (2026-11-12)

### Features

- **protocol:** add Tuya v3.5 LAN support ([#17](https://github.com/nubisco/homebridge-tuya-local-platform/issues/17)) ([b331adc](https://github.com/nubisco/homebridge-tuya-local-platform/commit/b331adc3520143c0b030c26e11482566e6c21b77))

## [2.0.5](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.4...v2.0.5) (2026-11-12)

### Bug Fixes

- **protocol:** stop a bad v3.4 frame from crashing the bridge ([#55](https://github.com/nubisco/homebridge-tuya-local-platform/issues/55)) ([0b12cb2](https://github.com/nubisco/homebridge-tuya-local-platform/commit/0b12cb2a8bcf471f028c167e43940ae4c48436b6)), closes [PKCS#7](https://github.com/PKCS/issues/7)

## [2.0.4](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.3...v2.0.4) (2026-11-12)

### Bug Fixes

- detect the colour format of HSB bulbs exposed over Matter ([#54](https://github.com/nubisco/homebridge-tuya-local-platform/issues/54)) ([c85b4a1](https://github.com/nubisco/homebridge-tuya-local-platform/commit/c85b4a1539b193e20cccb5ae1cedee9a401d4755))

## [2.0.3](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.2...v2.0.3) (2026-11-12)

### Bug Fixes

- use the detected color format when converting colors ([#51](https://github.com/nubisco/homebridge-tuya-local-platform/issues/51)) ([ed6c081](https://github.com/nubisco/homebridge-tuya-local-platform/commit/ed6c081117f2ea2efacf5d0f060b390a57e5af37))

## [2.0.2](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.1...v2.0.2) (2026-11-12)

### Bug Fixes

- don't assign EnergyCharacteristics onto api.hap (crashes on Homebridge 2.x) ([#50](https://github.com/nubisco/homebridge-tuya-local-platform/issues/50)) ([2294826](https://github.com/nubisco/homebridge-tuya-local-platform/commit/22948262e8489c0953d1e51b4592b8c8567f02d2))

## [2.0.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v2.0.0...v2.0.1) (2026-10-28)

### Bug Fixes

- **deps:** complete the lockfile for npm 10, which CI runs ([1f61c64](https://github.com/nubisco/homebridge-tuya-local-platform/commit/1f61c64b283ca9de345c599939cc53e2f0ade504))

# [2.0.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.8.0...v2.0.0) (2026-10-23)

- feat!: require Node.js 22.23.4 or newer ([3681c1f](https://github.com/nubisco/homebridge-tuya-local-platform/commit/3681c1ffd7b26240ea153821b86e5f6ab7fabc48))

### BREAKING CHANGES

- Node.js 20 is no longer supported. Node 20 reached end of
  life in April 2026 and gets no security fixes, so it stays exposed to the
  October 2026 Node.js security release (the Brotli remote code execution
  CVE-2026-111497 and the TLS hostname verification bypasses). Node 22
  releases before 22.23.4 are affected by the same release. Run Homebridge on
  Node.js 22.23.4 or newer, or any Node 24 release, before updating this
  plugin.

# [1.8.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.7.3...v1.8.0) (2026-10-19)

### Features

- expose devices over Matter on Homebridge 2 ([#46](https://github.com/nubisco/homebridge-tuya-local-platform/issues/46)) ([6b8e08b](https://github.com/nubisco/homebridge-tuya-local-platform/commit/6b8e08b2db14a92e9bd101557b9d4ee9f14edd61))

## [1.7.3](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.7.2...v1.7.3) (2026-10-08)

### Bug Fixes

- support Homebridge 2 APIs ([#39](https://github.com/nubisco/homebridge-tuya-local-platform/issues/39)) ([916f8c5](https://github.com/nubisco/homebridge-tuya-local-platform/commit/916f8c5d3955dba95a7bbffdf46d31b33ac955af))

## [1.7.2](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.7.1...v1.7.2) (2026-10-08)

### Bug Fixes

- **rgbtwlight:** update Saturation with the saturation value, not the hue ([#41](https://github.com/nubisco/homebridge-tuya-local-platform/issues/41)) ([0c9714d](https://github.com/nubisco/homebridge-tuya-local-platform/commit/0c9714d9a35156cb6f530770ed26f2f1f5f874cd))

## [1.7.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.7.0...v1.7.1) (2026-09-09)

### Bug Fixes

- **dehumidifier:** resolve dpTargetHumidity and fix the change-handler key ([#31](https://github.com/nubisco/homebridge-tuya-local-platform/issues/31)) ([66b6fea](https://github.com/nubisco/homebridge-tuya-local-platform/commit/66b6feaa6e6ff13f08f6951e864b28ec7aaac8de)), closes [#30](https://github.com/nubisco/homebridge-tuya-local-platform/issues/30) [#30](https://github.com/nubisco/homebridge-tuya-local-platform/issues/30)

# [1.7.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.6.1...v1.7.0) (2026-09-09)

### Features

- **config:** add a per-device disabled option ([#35](https://github.com/nubisco/homebridge-tuya-local-platform/issues/35)) ([ac197e5](https://github.com/nubisco/homebridge-tuya-local-platform/commit/ac197e5f9b1582a4d8a76ea2a6554c4ab31d38b2)), closes [#24](https://github.com/nubisco/homebridge-tuya-local-platform/issues/24)
- **protocol:** report a device outage once instead of once per retry ([#34](https://github.com/nubisco/homebridge-tuya-local-platform/issues/34)) ([d834123](https://github.com/nubisco/homebridge-tuya-local-platform/commit/d8341230fd09d66d4a37da2d79dc2c8ce8588cc1)), closes [#26](https://github.com/nubisco/homebridge-tuya-local-platform/issues/26)

## [1.6.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.6.0...v1.6.1) (2026-09-09)

### Bug Fixes

- **repo:** remove a tracked node_modules symlink from the repository ([#36](https://github.com/nubisco/homebridge-tuya-local-platform/issues/36)) ([d27d04f](https://github.com/nubisco/homebridge-tuya-local-platform/commit/d27d04f05a7dcf27fb3c945f7a2b62930efd8fa4))

# [1.6.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.5.4...v1.6.0) (2026-09-09)

### Features

- **platform:** connect directly to devices configured with an IP and version ([#33](https://github.com/nubisco/homebridge-tuya-local-platform/issues/33)) ([e166668](https://github.com/nubisco/homebridge-tuya-local-platform/commit/e1666682c9f98c48da2add64d8f216c13f749404)), closes [#23](https://github.com/nubisco/homebridge-tuya-local-platform/issues/23)

## [1.5.4](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.5.3...v1.5.4) (2026-09-09)

### Bug Fixes

- load HAP Categories from hap.Categories for Homebridge 2 ([#25](https://github.com/nubisco/homebridge-tuya-local-platform/issues/25)) ([78d11f0](https://github.com/nubisco/homebridge-tuya-local-platform/commit/78d11f01f9c5803ec012c1f03d7e05ed396ba9b9)), closes [#22](https://github.com/nubisco/homebridge-tuya-local-platform/issues/22) [#18](https://github.com/nubisco/homebridge-tuya-local-platform/issues/18)

## [1.5.3](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.5.2...v1.5.3) (2026-09-08)

### Bug Fixes

- **dehumidifier:** apply the documented dp\* DataPoint overrides ([#30](https://github.com/nubisco/homebridge-tuya-local-platform/issues/30)) ([05dcd62](https://github.com/nubisco/homebridge-tuya-local-platform/commit/05dcd6209c668d1ec3c88673c521949007d31f49))

## [1.5.2](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.5.1...v1.5.2) (2026-09-08)

### Bug Fixes

- **config:** show scaleBrightness for every type that supports brightness ([#29](https://github.com/nubisco/homebridge-tuya-local-platform/issues/29)) ([baa4c9a](https://github.com/nubisco/homebridge-tuya-local-platform/commit/baa4c9a64a63f1e05c1fa9e839749137ecd86690))

## [1.5.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.5.0...v1.5.1) (2026-08-05)

### Bug Fixes

- **docs:** restore the Homebridge-appropriate branding ([15f3025](https://github.com/nubisco/homebridge-tuya-local-platform/commit/15f3025578ee82c02e2e5bd2a3ebae42ca5171f0))

# [1.5.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.4.1...v1.5.0) (2026-07-20)

### Features

- **docs:** new plugin icon and favicon ([9d0008a](https://github.com/nubisco/homebridge-tuya-local-platform/commit/9d0008aa1fb37b5495ad308bd7894ef6ac4fd9a3))

## [1.4.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.4.0...v1.4.1) (2026-04-06)

### Bug Fixes

- point analytics script to self-hosted NAS endpoint ([a6b6f8e](https://github.com/nubisco/homebridge-tuya-local-platform/commit/a6b6f8ef5d6120b6eb24c8909d670c17e6f75ffd))

# [1.4.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.3.0...v1.4.0) (2026-04-05)

### Features

- new nubisco analytics integration ([f0c753e](https://github.com/nubisco/homebridge-tuya-local-platform/commit/f0c753e48bd044d1b909dfbd1e244b54820fc9e0))

# [1.3.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.5...v1.3.0) (2026-04-03)

### Features

- **docs:** reference docs.nubisco.io ([635ef47](https://github.com/nubisco/homebridge-tuya-local-platform/commit/635ef476bf8003c2c63c80d6e85dc24b107ad7ad))

## [1.2.5](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.4...v1.2.5) (2026-03-12)

### Bug Fixes

- replace Codecov badge with self-hosted GitHub coverage badge ([a66e474](https://github.com/nubisco/homebridge-tuya-local-platform/commit/a66e4745a094d52d866f665742962b302709739b))

## [1.2.4](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.3...v1.2.4) (2026-03-12)

### Bug Fixes

- **circuit-breaker:** resolve services from cache when accessory is not new ([bfed970](https://github.com/nubisco/homebridge-tuya-local-platform/commit/bfed9701ae1a05748746df8cb750969b72ce6609))

## [1.2.3](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.2...v1.2.3) (2026-03-12)

### Bug Fixes

- **circuit-breaker:** don't set temperature to 0 when DP 103 is absent on connect ([#8](https://github.com/nubisco/homebridge-tuya-local-platform/issues/8)) ([f9a4fac](https://github.com/nubisco/homebridge-tuya-local-platform/commit/f9a4fac1abb5c4a2c726c3d381d829a692b063bc))

## [1.2.2](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.1...v1.2.2) (2026-03-11)

### Bug Fixes

- remove peerDependencies to pass homebridge plugin verification ([c390137](https://github.com/nubisco/homebridge-tuya-local-platform/commit/c390137f37d3a1c58c6cdf13bae97497705b7df1))

## [1.2.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.2.0...v1.2.1) (2026-03-11)

### Bug Fixes

- address homebridge plugin verification failures ([56e47bb](https://github.com/nubisco/homebridge-tuya-local-platform/commit/56e47bb24a0383b6091805105653a21928c03b3e))

# [1.2.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.1.2...v1.2.0) (2026-03-09)

### Features

- add comprehensive test coverage and project health improvements ([a1885a3](https://github.com/nubisco/homebridge-tuya-local-platform/commit/a1885a3f201a199d410efe7d624bec96fdf09ee8))

## [1.1.2](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.1.1...v1.1.2) (2026-03-08)

### Bug Fixes

- circuit breaker inverted logic ([8d667f9](https://github.com/nubisco/homebridge-tuya-local-platform/commit/8d667f97a5f23149c9345369ed67c973fc818ec9))

## [1.1.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.1.0...v1.1.1) (2026-03-08)

### Bug Fixes

- bump not matrix to minimum 20 ([378c406](https://github.com/nubisco/homebridge-tuya-local-platform/commit/378c4060cbabebb4ec216b9f8b1c0da5d74337e6))

# [1.1.0](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.0.1...v1.1.0) (2026-03-08)

### Features

- add perliminary unit tests ([#4](https://github.com/nubisco/homebridge-tuya-local-platform/issues/4)) ([92b11d7](https://github.com/nubisco/homebridge-tuya-local-platform/commit/92b11d7cf521622807863d270120a925a6d382a8))

## [1.0.1](https://github.com/nubisco/homebridge-tuya-local-platform/compare/v1.0.0...v1.0.1) (2026-03-08)

### Bug Fixes

- use correct HAP category names and set initial characteristic values ([#3](https://github.com/nubisco/homebridge-tuya-local-platform/issues/3)) ([7d1c09b](https://github.com/nubisco/homebridge-tuya-local-platform/commit/7d1c09b9678fb513a6745b29d5e1d5ffdfe80d80))

# 1.0.0 (2026-03-08)

### Bug Fixes

- add token to allow semantic release to make changes ([#2](https://github.com/nubisco/homebridge-tuya-local-platform/issues/2)) ([7a952f9](https://github.com/nubisco/homebridge-tuya-local-platform/commit/7a952f9a59b46ab42799193cc16874918d56af3e))
- semantic release wrong token used ([182a4a7](https://github.com/nubisco/homebridge-tuya-local-platform/commit/182a4a709b9dd4fedf3a6f18334cc38839880129))
