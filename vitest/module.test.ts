/**
 * @file vitest/module.test.ts
 * @description This file contains the tests for the MqttPlatform class.
 * @author Luca Liguori
 */

const NAME = 'MqttPlatform';
const MATTER_PORT = 6000;

/**
 * WARNING!!!
 * The tests in this unit are supposed to run sequentially because they depend on the Matterbridge/Matter state.
 * Is not possible for timing reasons to create and destroy a Matter node each test to keep isolation.
 */

import { readFileSync } from 'node:fs';

import { bridgedNode, MatterbridgeEndpoint, onOffLight, type PlatformMatterbridge } from 'matterbridge';
import { LogLevel } from 'matterbridge/logger';
import {
  addMatterbridge,
  createServerNode,
  createTestEnvironment,
  destroyTestEnvironment,
  getMatterbridge,
  log,
  loggerDebugSpy,
  loggerErrorSpy,
  loggerInfoSpy,
  loggerLogSpy,
  loggerWarnSpy,
  setDebug,
  setupTest,
  startServerNode,
  stopServerNode,
} from 'matterbridge/test-utils/vitest';
import { waiter } from 'matterbridge/utils';
import type { IPublishPacket } from 'mqtt';

import initializePlugin, { MqttPlatform, type MqttPlatformConfig } from '../src/module.js';
import { MqttService } from '../src/mqtt.js';

const mqttConnectSpy = vi.spyOn(MqttService.prototype, 'connect').mockResolvedValue(true);
const mqttCloseSpy = vi.spyOn(MqttService.prototype, 'close').mockResolvedValue(true);
const mqttSubscribeSpy = vi.spyOn(MqttService.prototype, 'subscribe').mockResolvedValue(true);
const mqttPublishSpy = vi.spyOn(MqttService.prototype, 'publish').mockResolvedValue(true);

/**
 * Creates a minimal MQTT publish packet for platform message event tests.
 *
 * @param {string} topic The MQTT topic carried by the packet.
 * @param {Buffer | string} payload The MQTT payload carried by the packet.
 * @param {boolean} [retain] Whether the packet should be marked as retained.
 * @returns {IPublishPacket} A publish packet suitable for MqttService emit tests.
 */
function createPublishPacket(topic: string, payload: Buffer | string, retain = false): IPublishPacket {
  return { cmd: 'publish', dup: false, qos: 0, retain, topic, payload };
}

function handleMqttMessage(platform: MqttPlatform, topic: string, payload: string, retain = false): void {
  platform.mqttMessageHandler(topic, payload, createPublishPacket(topic, payload, retain));
}

await setupTest(NAME, false);

describe('MqttPlatform', () => {
  let matterbridge: PlatformMatterbridge;
  let platform: MqttPlatform;
  let mqttService: MqttService;

  const defaultConfig: MqttPlatformConfig = JSON.parse(readFileSync('matterbridge-mqtt.config.json', 'utf-8'));
  const config: MqttPlatformConfig = {
    ...defaultConfig,
    debug: true,
  };

  beforeAll(async () => {
    // Create Matterbridge environment
    await createTestEnvironment();
    await createServerNode(MATTER_PORT);
    await startServerNode();
    matterbridge = getMatterbridge();
  });

  beforeEach(() => {
    // Reset the mock calls before each test
    vi.clearAllMocks();
  });

  afterEach(async () => {
    // Cleanup after each test
    await setDebug(false);
  });

  afterAll(async () => {
    // Destroy Matterbridge environment
    await stopServerNode();
    await destroyTestEnvironment();

    // Restore all mocks
    vi.restoreAllMocks();
  });

  it('should throw error in load when version is not valid', () => {
    expect(() => initializePlugin({ ...matterbridge, matterbridgeVersion: '1.0.0' }, log, config)).toThrow(
      'This plugin requires Matterbridge version >= "3.11.0". Please update Matterbridge to the latest version in the frontend.',
    );
  });

  it('should initialize platform with config name', () => {
    platform = new MqttPlatform(matterbridge, log, config);
    addMatterbridge(platform);
    expect(platform).toBeInstanceOf(MqttPlatform);
    // oxlint-disable-next-line typescript/ban-ts-comment
    // @ts-ignore Accessing private property for testing
    mqttService = platform.mqtt;
    expect(mqttService).toBeInstanceOf(MqttService);
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Initializing platform ${config.name}...`);
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Platform ${config.name} initialized successfully`);
  });

  it('should call onStart without reason', async () => {
    await platform.onStart();
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Starting platform ${config.name} with reason: no reason provided...`);
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Platform ${config.name} started successfully`);
  });

  it('should create a light device', async () => {
    mqttService.emit('connect');
    await waiter('MQTT connected', () => loggerInfoSpy.mock.calls.some((c) => /MQTT connected/.test(c[0])), false, 100, 10);
    expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT connected/));
    loggerInfoSpy.mockClear();

    mqttService.emit('subscribed', `${config.topic}/light1/config/root`);
    await waiter('MQTT subscribed', () => loggerInfoSpy.mock.calls.some((c) => /MQTT subscribed/.test(c[0])), false, 100, 10);
    expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT subscribed/));
    loggerInfoSpy.mockClear();

    mqttService.emit('published', `${config.topic}/light1/config/root`, 'test payload');
    await waiter('MQTT published', () => loggerInfoSpy.mock.calls.some((c) => /MQTT published/.test(c[0])), false, 100, 10);
    expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT published/));
    loggerInfoSpy.mockClear();

    mqttService.emit('reconnect');
    await waiter('MQTT reconnecting', () => loggerDebugSpy.mock.calls.some((c) => /MQTT reconnecting/.test(c[0])), false, 100, 10);
    expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT reconnecting/));
    loggerDebugSpy.mockClear();

    mqttService.emit('error', new Error('Test error'));
    await waiter('MQTT error', () => loggerErrorSpy.mock.calls.some((c) => /MQTT error/.test(c[0])), false, 100, 10);
    expect(loggerErrorSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT error/));
    loggerErrorSpy.mockClear();

    mqttService.emit('message', `${config.topic}/light1/config/root`, 'wrong payload', createPublishPacket(`${config.topic}/light1/config/root`, 'wrong payload'));
    await waiter('Failed to parse', () => loggerErrorSpy.mock.calls.some((c) => /Failed to parse MQTT message/.test(c[0])), false, 100, 10);
    expect(loggerErrorSpy).toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
    loggerErrorSpy.mockClear();

    mqttService.emit(
      'message',
      `${config.topic}/light1/config/root`,
      JSON.stringify({
        deviceTypes: ['OnOffLight'],
        clusters: {
          BridgedDeviceBasicInformation: { nodeLabel: 'Light 1' },
          LevelControl: { onLevel: 128 },
        },
      }),
      createPublishPacket(
        `${config.topic}/light1/config/root`,
        JSON.stringify({
          deviceTypes: ['OnOffLight'],
          clusters: {
            BridgedDeviceBasicInformation: { nodeLabel: 'Light 1' },
            LevelControl: { onLevel: 128 },
          },
        }),
      ),
    );
    await waiter('MQTT message config', () => loggerDebugSpy.mock.calls.some((c) => /MQTT message on/.test(c[0])), false, 100, 10);
    expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT message on/));
    loggerDebugSpy.mockClear();

    mqttService.emit(
      'message',
      `${config.topic}/light1/state/root`,
      JSON.stringify({ OnOff: { onOff: false }, LevelControl: { currentLevel: 254 } }),
      createPublishPacket(`${config.topic}/light1/state/root`, JSON.stringify({ OnOff: { onOff: false }, LevelControl: { currentLevel: 254 } })),
    );
    await waiter('MQTT message state', () => loggerDebugSpy.mock.calls.some((c) => /MQTT message on/.test(c[0])), false, 100, 10);
    expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT message on/));
    loggerDebugSpy.mockClear();

    mqttService.emit('close');
    await waiter('MQTT connection closed', () => loggerInfoSpy.mock.calls.some((c) => /MQTT connection closed/.test(c[0])), false, 100, 10);
    expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT connection closed/));
    loggerInfoSpy.mockClear();
  });

  it('should call onConfigure', async () => {
    platform.state.clear();
    platform.subscribe.clear();
    await platform.onConfigure();
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Configuring platform ${config.name}...`);
    expect(loggerDebugSpy).toHaveBeenCalledWith('Setting states...');
    expect(loggerDebugSpy).toHaveBeenCalledWith('Setting subscribes...');
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Platform ${config.name} configured successfully`);
  });

  it('should publish once per change when subscriptions are replayed or the endpoint is recreated', async () => {
    const topic = `${config.topic}/replay/subscribe/root`;
    const payload = JSON.stringify({ OnOff: ['onOff'] });
    const wasConfigured = platform.isConfigured;
    platform.isConfigured = true;
    try {
      // Reuse the MQTT device ID with a fresh endpoint on the second pass.
      for (let pass = 0; pass < 2; pass++) {
        const device = new MatterbridgeEndpoint([onOffLight, bridgedNode], { id: 'replay' });
        device.createDefaultBridgedDeviceBasicInformationClusterServer('Replay', 'replay');
        device.addRequiredClusters();
        await platform.registerDevice(device);
        await device.setAttribute('OnOff', 'onOff', false);
        mqttPublishSpy.mockClear();

        handleMqttMessage(platform, topic, payload);
        for (let i = 0; i < 10; i++) handleMqttMessage(platform, topic, payload, true);
        await platform.updateHandler(`${config.topic}/replay/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
        expect(mqttPublishSpy).toHaveBeenCalledExactlyOnceWith(`${config.topic}/replay/write/root`, JSON.stringify({ OnOff: { onOff: true } }), { retain: false });

        mqttPublishSpy.mockClear();
        handleMqttMessage(platform, topic, JSON.stringify({ onOff: ['OnOff', 'onOff'] }));
        await device.setAttribute('OnOff', 'onOff', false);
        expect(mqttPublishSpy).toHaveBeenCalledExactlyOnceWith(`${config.topic}/replay/write/root`, JSON.stringify({ OnOff: { onOff: false } }), { retain: false });
        await platform.unregisterDevice(device);
      }
    } finally {
      const device = platform.getDeviceById('replay');
      if (device) await platform.unregisterDevice(device);
      platform.isConfigured = wasConfigured;
      platform.subscribe.delete(topic);
      platform.deviceData.delete('replay');
    }
  });

  it('should update every device logger when the logger level changes', async () => {
    const devices = [new MatterbridgeEndpoint(bridgedNode, { id: 'logger-first' }), new MatterbridgeEndpoint(bridgedNode, { id: 'logger-second' })];
    devices[0].log.logLevel = LogLevel.DEBUG;
    devices[1].log.logLevel = LogLevel.INFO;
    const getDevicesSpy = vi.spyOn(platform, 'getDevices').mockReturnValue(devices);

    try {
      await platform.onChangeLoggerLevel(LogLevel.ERROR);
      for (const device of devices) {
        expect(device.log.logLevel).toBe(LogLevel.ERROR);
      }

      await platform.onChangeLoggerLevel(LogLevel.DEBUG);
      for (const device of devices) {
        expect(device.log.logLevel).toBe(LogLevel.DEBUG);
      }
    } finally {
      getDevicesSpy.mockRestore();
    }
  });

  it('should resolve when the logger level changes with no registered devices', async () => {
    const getDevicesSpy = vi.spyOn(platform, 'getDevices').mockReturnValue([]);

    try {
      await expect(platform.onChangeLoggerLevel(LogLevel.DEBUG)).resolves.toBeUndefined();
    } finally {
      getDevicesSpy.mockRestore();
    }
  });

  it('should call onShutdown with reason', async () => {
    config.unregisterOnShutdown = false;
    await platform.onShutdown('Test reason');
    config.unregisterOnShutdown = true;
    await platform.onShutdown();
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Shutting down platform ${config.name} with reason: Test reason...`);
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Shutting down platform ${config.name} with reason: no reason provided...`);
    expect(loggerInfoSpy).toHaveBeenCalledWith(`Platform ${config.name} shut down successfully`);
  });

  describe('mqttTopicParser', () => {
    it('should return null for a topic that does not match the expected format', () => {
      expect(platform.mqttTopicParser('invalid')).toBeNull();
      expect(platform.mqttTopicParser(`${config.topic}/device1`)).toBeNull();
      expect(platform.mqttTopicParser(`${config.topic}/device1/config`)).toBeNull();
      expect(platform.mqttTopicParser(`${config.topic}/device1/config/root/extra`)).toBeNull();
    });

    it('should parse a config topic', () => {
      expect(platform.mqttTopicParser(`${config.topic}/light1/config/root`)).toEqual({
        deviceId: 'light1',
        subTopic: 'config',
        endpointName: 'root',
      });
    });

    it('should parse a state topic', () => {
      expect(platform.mqttTopicParser(`${config.topic}/sensor1/state/root`)).toEqual({
        deviceId: 'sensor1',
        subTopic: 'state',
        endpointName: 'root',
      });
    });

    it('should parse a command topic', () => {
      expect(platform.mqttTopicParser(`${config.topic}/switch1/command/root`)).toEqual({
        deviceId: 'switch1',
        subTopic: 'command',
        endpointName: 'root',
      });
    });
  });

  describe('mqttMessageHandler', () => {
    it('should log error when payload is not valid JSON', () => {
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, 'invalid json');
      expect(loggerErrorSpy).toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
    });

    it('should log warn when topic does not match expected format', () => {
      handleMqttMessage(platform, 'invalid/topic', JSON.stringify({ key: 'value' }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/does not match expected format/));
    });

    it('should log info for a config message', () => {
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify({ deviceTypes: ['OnOffLight'] }));
      expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/Received/));
    });

    it('should log retained when packet is retained', () => {
      const topic = `${config.topic}/light1/config/root`;
      const payload = JSON.stringify({ deviceTypes: ['OnOffLight'] });
      handleMqttMessage(platform, topic, payload, true);
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/MQTT retained message on/));
    });

    it('should destroy device when config message has empty payload', () => {
      const topic = `${config.topic}/light1/config/root`;
      const stateTopic = `${config.topic}/light1/state/root`;
      const otherStateTopic = `${config.topic}/other-light/state/root`;
      const destroyDeviceSpy = vi.spyOn(platform, 'destroyDevice').mockImplementation(() => {});
      platform.state.set(stateTopic, JSON.stringify({ OnOff: { onOff: true } }));
      platform.state.set(otherStateTopic, JSON.stringify({ OnOff: { onOff: false } }));
      handleMqttMessage(platform, topic, '');
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT message on '${topic}': empty payload`);
      expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/treating as device deletion request/));
      expect(platform.state.has(stateTopic)).toBe(false);
      expect(platform.state.has(otherStateTopic)).toBe(true);
      expect(destroyDeviceSpy).toHaveBeenCalledWith('light1');
      platform.state.delete(otherStateTopic);
      destroyDeviceSpy.mockRestore();
    });

    it('should destroy device when retained config message has empty payload', () => {
      const topic = `${config.topic}/retained-light/config/root`;
      const destroyDeviceSpy = vi.spyOn(platform, 'destroyDevice').mockImplementation(() => {});
      handleMqttMessage(platform, topic, '', true);
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT retained message on '${topic}': empty payload`);
      expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/treating as device deletion request/));
      expect(destroyDeviceSpy).toHaveBeenCalledWith('retained-light');
      destroyDeviceSpy.mockRestore();
    });

    it('should log warn when config deviceTypes is missing', () => {
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify({ clusters: {} }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/deviceTypes.*missing or not an array/));
    });

    it('should log warn when config payload is not an object', () => {
      const createDeviceSpy = vi.spyOn(platform, 'createDevice');
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify(null));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/config is missing or not an object/));
      expect(createDeviceSpy).not.toHaveBeenCalled();
      createDeviceSpy.mockRestore();
    });

    it('should log warn when config deviceTypes is not an array', () => {
      const createDeviceSpy = vi.spyOn(platform, 'createDevice');
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify({ deviceTypes: { OnOffLight: true }, clusters: {} }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/deviceTypes.*missing or not an array/));
      expect(createDeviceSpy).not.toHaveBeenCalled();
      createDeviceSpy.mockRestore();
    });

    it('should log warn when config clusters is missing', () => {
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify({ deviceTypes: ['OnOffLight'] }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/clusters.*missing or not an object/));
    });

    it('should log warn when config clusters is null', () => {
      const createDeviceSpy = vi.spyOn(platform, 'createDevice');
      handleMqttMessage(platform, `${config.topic}/light1/config/root`, JSON.stringify({ deviceTypes: ['OnOffLight'], clusters: null }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/clusters.*missing or not an object/));
      expect(createDeviceSpy).not.toHaveBeenCalled();
      createDeviceSpy.mockRestore();
    });

    it('should log info for a state message', () => {
      platform.isConfigured = true; // Set to true to allow state updates to be processed
      handleMqttMessage(platform, `${config.topic}/sensor1/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(loggerInfoSpy).toHaveBeenCalledWith(expect.stringMatching(/Received/));
    });

    it('should ignore state message when payload is empty', () => {
      const topic = `${config.topic}/empty-state/state/root`;
      const updateHandlerSpy = vi.spyOn(platform, 'updateHandler').mockResolvedValue();
      platform.isConfigured = true;
      handleMqttMessage(platform, topic, '');
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT message on '${topic}': empty payload`);
      expect(loggerDebugSpy).toHaveBeenCalledWith(`MQTT message on '${topic}': empty payload`);
      expect(platform.state.has(topic)).toBe(false);
      expect(updateHandlerSpy).not.toHaveBeenCalled();
      expect(loggerErrorSpy).not.toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
      updateHandlerSpy.mockRestore();
    });

    it('should ignore retained state message when payload is empty', () => {
      const topic = `${config.topic}/empty-retained-state/state/root`;
      const updateHandlerSpy = vi.spyOn(platform, 'updateHandler').mockResolvedValue();
      platform.isConfigured = true;
      handleMqttMessage(platform, topic, '', true);
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT retained message on '${topic}': empty payload`);
      expect(loggerDebugSpy).toHaveBeenCalledWith(`MQTT retained message on '${topic}': empty payload`);
      expect(platform.state.has(topic)).toBe(false);
      expect(updateHandlerSpy).not.toHaveBeenCalled();
      expect(loggerErrorSpy).not.toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
      updateHandlerSpy.mockRestore();
    });

    it('should log warn when state payload is not an object', () => {
      handleMqttMessage(platform, `${config.topic}/sensor1/state/root`, JSON.stringify([]));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/state is missing or not an object/));
    });

    it('should log warn when state payload is null', () => {
      handleMqttMessage(platform, `${config.topic}/sensor1/state/root`, JSON.stringify(null));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/state is missing or not an object/));
    });

    it('should ignore subscribe message when payload is empty', () => {
      const topic = `${config.topic}/light1/subscribe/root`;
      handleMqttMessage(platform, topic, '');
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT message on '${topic}': empty payload`);
      expect(loggerErrorSpy).not.toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
    });

    it('should log warn when subscribe payload is not an object', () => {
      handleMqttMessage(platform, `${config.topic}/light1/subscribe/root`, JSON.stringify([]));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/subscribe is missing or not an object/));
    });

    it('should log warn when subscribe payload is null', () => {
      handleMqttMessage(platform, `${config.topic}/light1/subscribe/root`, JSON.stringify(null));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/subscribe is missing or not an object/));
    });

    it('should ignore write message when payload is empty', () => {
      const topic = `${config.topic}/light1/write/root`;
      handleMqttMessage(platform, topic, '');
      expect(loggerLogSpy).toHaveBeenCalledWith(LogLevel.DEBUG, `MQTT message on '${topic}': empty payload`);
      expect(loggerWarnSpy).not.toHaveBeenCalled();
    });

    it('should ignore write message with payload', () => {
      handleMqttMessage(platform, `${config.topic}/light1/write/root`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(loggerWarnSpy).not.toHaveBeenCalled();
      expect(loggerErrorSpy).not.toHaveBeenCalledWith(expect.stringMatching(/Failed to parse MQTT message/));
    });

    it('should log warn for an unrecognized subTopic', () => {
      handleMqttMessage(platform, `${config.topic}/switch1/command/root`, JSON.stringify({ key: 'value' }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/unrecognized subTopic/));
    });
  });

  describe('createDevice', () => {
    it('should log debug when creating a device', () => {
      platform.createDevice('light1', 'root', { deviceTypes: ['OnOffLight'], clusters: {} });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID light1/));
    });

    it('should create a device without BridgedDeviceBasicInformation cluster', () => {
      platform.createDevice('light2', 'root', { deviceTypes: ['OnOffLight'], clusters: {} });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID light2/));
    });

    it('should create a device with BridgedDeviceBasicInformation cluster attributes', () => {
      platform.createDevice('light3', 'root', {
        deviceTypes: ['OnOffLight'],
        clusters: {
          BridgedDeviceBasicInformation: {
            nodeLabel: 'My Light',
            serialNumber: 'SN-001',
            vendorId: 0xfff1,
            vendorName: 'Acme',
            productName: 'Smart Light',
            softwareVersion: 1,
            softwareVersionString: '1.0.0',
            hardwareVersion: 1,
            hardwareVersionString: '1.0',
          },
        },
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID light3/));
    });

    it('should validate the serial number and node label before creating a device', () => {
      const validateDeviceSpy = vi.spyOn(platform, 'validateDevice').mockReturnValue(false);
      const setSelectDeviceSpy = vi.spyOn(platform, 'setSelectDevice');
      platform.createDevice('blocked-light', 'root', {
        deviceTypes: ['OnOffLight'],
        clusters: {
          BridgedDeviceBasicInformation: {
            nodeLabel: 'Blocked Light',
            serialNumber: 'BLOCKED-001',
          },
        },
      });
      expect(setSelectDeviceSpy).toHaveBeenCalledWith('BLOCKED-001', 'Blocked Light');
      expect(validateDeviceSpy).toHaveBeenCalledWith(['BLOCKED-001', 'Blocked Light']);
      expect(loggerDebugSpy).not.toHaveBeenCalledWith(expect.stringMatching(/Created Bridged Device Basic Information Cluster/));
      validateDeviceSpy.mockRestore();
      setSelectDeviceSpy.mockRestore();
    });

    it('should create a device with an unknown device type', () => {
      platform.createDevice('sensor1', 'root', { deviceTypes: ['UnknownType'], clusters: {} });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID sensor1/));
    });

    it('should warn when a device type is not supported', () => {
      platform.createDevice('unknown1', 'root', { deviceTypes: ['NotADeviceType'], clusters: {} });
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/Device type 'NotADeviceType' is not supported/));
    });

    it('should warn when a cluster is not supported', () => {
      platform.createDevice('unknown-cluster', 'root', { deviceTypes: ['OnOffLight'], clusters: { NotACluster: {} } });
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/Cluster 'NotACluster' is not supported/));
    });

    it('should create a device with all supported device types', () => {
      platform.createDevice('all-types', 'root', {
        deviceTypes: [
          // Chapter 2. Utility device types
          'PowerSource',
          'ElectricalSensor',
          // Chapter 4. Lighting device types
          'OnOffLight',
          'DimmableLight',
          'ColorTemperatureLight',
          'ExtendedColorLight',
          // Chapter 5. Smart plugs/Outlets and other Actuators device types
          'OnOffPlugInUnit',
          'DimmablePlugInUnit',
          'MountedOnOffControl',
          'MountedDimmableLoadControl',
          'Pump',
          'WaterValve',
          'IrrigationSystem',
        ],
        clusters: {},
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID all-types/));
    });

    it('should create a Power Source device with replaceable battery cluster', () => {
      platform.createDevice('ps-replaceable', 'root', {
        deviceTypes: ['PowerSource'],
        clusters: { PowerSource: { batReplacementDescription: 'AAA', batQuantity: 3, batPercentRemaining: 200, batChargeLevel: 0 } },
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Created Power Source Replaceable Battery Cluster/));
    });

    it('should create a Power Source device with rechargeable battery cluster', () => {
      platform.createDevice('ps-rechargeable', 'root', {
        deviceTypes: ['PowerSource'],
        clusters: { PowerSource: { batChargeState: 0, batFunctionalWhileCharging: true } },
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Created Power Source Rechargeable Battery Cluster/));
    });

    it('should create a Power Source device with battery cluster', () => {
      platform.createDevice('ps-battery', 'root', {
        deviceTypes: ['PowerSource'],
        clusters: { PowerSource: { batChargeLevel: 0 } },
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Created Power Source Battery Cluster/));
    });

    it('should create a Power Source device with wired cluster', () => {
      platform.createDevice('ps-wired', 'root', {
        deviceTypes: ['PowerSource'],
        clusters: { PowerSource: { wiredCurrentType: 0 } },
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Created Power Source Wired Cluster/));
    });

    it('should create a Soil Sensor device', () => {
      platform.createDevice('soil1', 'root', {
        deviceTypes: ['SoilSensor'],
        clusters: {},
      });
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Creating device with ID soil1/));
    });

    it('should point the configUrl at the plugin frontend with the device id', () => {
      const registerDeviceSpy = vi.spyOn(platform, 'registerDevice').mockReturnValue(Promise.resolve());
      platform.createDevice('cfg-light', 'root', { deviceTypes: ['OnOffLight'], clusters: {} });
      const registered = registerDeviceSpy.mock.calls[0]?.[0] as { configUrl?: string } | undefined;
      expect(registered?.configUrl).toBe('/plugins/matterbridge-mqtt/?id=cfg-light');
      registerDeviceSpy.mockRestore();
    });
  });

  describe('destroyDevice', () => {
    it('should warn when device is not registered', () => {
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(null);
      platform.destroyDevice('missing-device');
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/is not registered/));
      getDeviceByIdSpy.mockRestore();
    });

    it('should unregister device when it is registered', () => {
      const mockDevice = { id: 'light1' };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const unregisterDeviceSpy = vi.spyOn(platform, 'unregisterDevice').mockResolvedValue();
      platform.destroyDevice('light1');
      expect(loggerInfoSpy).toHaveBeenCalledWith("Destroying device with ID 'light1'");
      expect(unregisterDeviceSpy).toHaveBeenCalledWith(mockDevice);
      unregisterDeviceSpy.mockRestore();
      getDeviceByIdSpy.mockRestore();
    });
  });

  describe('onConfigure', () => {
    beforeEach(() => {
      platform.state.clear();
      platform.subscribe.clear();
    });

    it('should log info when state and subscribe entries are empty', async () => {
      await platform.onConfigure();
      expect(loggerInfoSpy).toHaveBeenCalledWith(`Configuring platform ${config.name}...`);
      expect(loggerDebugSpy).toHaveBeenCalledWith('Setting states...');
      expect(loggerDebugSpy).toHaveBeenCalledWith('Setting subscribes...');
      expect(loggerInfoSpy).toHaveBeenCalledWith(`Platform ${config.name} configured successfully`);
    });

    it('should replay stored state through updateHandler', async () => {
      const updateHandlerSpy = vi.spyOn(platform, 'updateHandler').mockResolvedValue();
      platform.state.set(`${config.topic}/light1/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      await platform.onConfigure();
      expect(updateHandlerSpy).toHaveBeenCalledWith(`${config.topic}/light1/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      updateHandlerSpy.mockRestore();
    });

    it('should replay stored subscribe entries through subscribeHandler', async () => {
      const subscribeHandlerSpy = vi.spyOn(platform, 'subscribeHandler').mockResolvedValue();
      platform.subscribe.set(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      await platform.onConfigure();
      expect(subscribeHandlerSpy).toHaveBeenCalledWith(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      subscribeHandlerSpy.mockRestore();
    });
  });

  describe('updateHandler', () => {
    beforeEach(() => {
      platform.state.clear();
    });

    it('should warn when state topic does not match expected format', async () => {
      await platform.updateHandler('invalid-topic', JSON.stringify({ OnOff: { onOff: true } }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/does not match expected format/));
    });

    it('should warn when device is not registered', async () => {
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockImplementation(() => null);
      await platform.updateHandler(`${config.topic}/unknownDevice/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/is not registered/));
      getDeviceByIdSpy.mockRestore();
    });

    it('should skip setCluster for non-root endpoint', async () => {
      const mockSetCluster = vi.fn<() => Promise<void>>().mockImplementation(async () => {});
      const mockDevice = {
        log: { debug: vi.fn<(...args: unknown[]) => void>(), warn: vi.fn<(...args: unknown[]) => void>() },
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        setCluster: mockSetCluster,
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.updateHandler(`${config.topic}/light1/state/sensor`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(mockSetCluster).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should warn on device log when cluster is not on device', async () => {
      const mockWarn = vi.fn<(...args: unknown[]) => void>();
      const mockSetCluster = vi.fn<() => Promise<void>>().mockImplementation(async () => {});
      const mockDevice = {
        log: { debug: vi.fn<(...args: unknown[]) => void>(), warn: mockWarn },
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(false),
        setCluster: mockSetCluster,
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.updateHandler(`${config.topic}/light1/state/root`, JSON.stringify({ UnknownCluster: { attr: true } }));
      expect(mockWarn).toHaveBeenCalledWith(expect.stringMatching(/does not have cluster/));
      expect(mockSetCluster).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should call setCluster for registered device with root endpoint and known cluster', async () => {
      const mockSetCluster = vi.fn<() => Promise<void>>().mockImplementation(async () => {});
      const mockDebug = vi.fn<(...args: unknown[]) => void>();
      const mockDevice = {
        log: { debug: mockDebug, warn: vi.fn<(...args: unknown[]) => void>() },
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        setCluster: mockSetCluster,
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.updateHandler(`${config.topic}/light1/state/root`, JSON.stringify({ OnOff: { onOff: false } }));
      expect(mockDebug).toHaveBeenCalledWith(expect.stringMatching(/Setting cluster 'OnOff'/));
      expect(mockDevice.hasClusterServer).toHaveBeenCalledWith('OnOff');
      expect(mockSetCluster).toHaveBeenCalledWith('OnOff', { onOff: false }, expect.anything());
      getDeviceByIdSpy.mockRestore();
    });

    it('should skip unknown clusters and call setCluster only for present ones', async () => {
      const mockSetCluster = vi.fn<() => Promise<void>>().mockImplementation(async () => {});
      const mockWarn = vi.fn<(...args: unknown[]) => void>();
      const mockDevice = {
        log: { debug: vi.fn<(...args: unknown[]) => void>(), warn: mockWarn },
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockImplementation((cluster) => cluster === 'OnOff'),
        setCluster: mockSetCluster,
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.updateHandler(`${config.topic}/light1/state/root`, JSON.stringify({ OnOff: { onOff: true }, UnknownCluster: { attr: 1 } }));
      expect(mockSetCluster).toHaveBeenCalledTimes(1);
      expect(mockSetCluster).toHaveBeenCalledWith('OnOff', { onOff: true }, expect.anything());
      expect(mockWarn).toHaveBeenCalledWith(expect.stringMatching(/does not have cluster/));
      getDeviceByIdSpy.mockRestore();
    });
  });

  describe('subscribeHandler', () => {
    it('should warn when subscribe topic does not match expected format', async () => {
      await platform.subscribeHandler('invalid-topic', JSON.stringify({ OnOff: ['onOff'] }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/does not match expected format/));
    });

    it('should warn when device is not registered', async () => {
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockImplementation(() => null);
      await platform.subscribeHandler(`${config.topic}/unknownDevice/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/is not registered/));
      getDeviceByIdSpy.mockRestore();
    });

    it('should skip subscriptions for non-root endpoint', async () => {
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockReturnValue(true),
        subscribeAttribute: vi.fn<(...args: unknown[]) => void>(),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/sensor`, JSON.stringify({ OnOff: ['onOff'] }));
      expect(mockDevice.subscribeAttribute).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should warn when subscribe cluster is not on the device', async () => {
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(false),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockReturnValue(true),
        subscribeAttribute: vi.fn<(...args: unknown[]) => void>(),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/Cannot subscribe to cluster 'OnOff' for device 'light1'/));
      expect(mockDevice.subscribeAttribute).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should warn when subscribe attributes are not an array', async () => {
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockReturnValue(true),
        subscribeAttribute: vi.fn<(...args: unknown[]) => void>(),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/attributes for cluster 'OnOff' in subscribe are not an array/));
      expect(mockDevice.subscribeAttribute).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should warn when subscribe attribute is not on the device', async () => {
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockReturnValue(false),
        subscribeAttribute: vi.fn<(...args: unknown[]) => void>(),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/Cannot subscribe to cluster 'OnOff:onOff' for device 'light1'/));
      expect(mockDevice.subscribeAttribute).not.toHaveBeenCalled();
      getDeviceByIdSpy.mockRestore();
    });

    it('should subscribe attribute and publish updates on the write topic', async () => {
      let listener: ((value: unknown) => void) | undefined;
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockReturnValue(true),
        subscribeAttribute: vi.fn<(cluster: string, attribute: string, l: (value: unknown) => void) => void>().mockImplementation((_cluster, _attribute, l) => {
          listener = l;
        }),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff'] }));
      expect(mockDevice.subscribeAttribute).toHaveBeenCalledWith('OnOff', 'onOff', expect.any(Function));
      expect(listener).toBeDefined();
      listener?.(true);
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Received update for subscribed attribute 'OnOff:onOff' on device 'light1'/));
      expect(mqttPublishSpy).toHaveBeenCalledWith(`${config.topic}/light1/write/root`, JSON.stringify({ OnOff: { onOff: true } }), { retain: false });
      getDeviceByIdSpy.mockRestore();
    });

    it('should subscribe known attributes and skip unknown attributes in the same cluster', async () => {
      const mockDevice = {
        hasClusterServer: vi.fn<(cluster?: unknown) => boolean>().mockReturnValue(true),
        hasAttributeServer: vi.fn<(cluster?: unknown, attribute?: unknown) => boolean>().mockImplementation((_cluster, attribute) => attribute === 'onOff'),
        subscribeAttribute: vi.fn<(...args: unknown[]) => void>(),
      };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await platform.subscribeHandler(`${config.topic}/light1/subscribe/root`, JSON.stringify({ OnOff: ['onOff', 'missingAttribute'] }));
      expect(mockDevice.subscribeAttribute).toHaveBeenCalledTimes(1);
      expect(mockDevice.subscribeAttribute).toHaveBeenCalledWith('OnOff', 'onOff', expect.any(Function));
      expect(loggerWarnSpy).toHaveBeenCalledWith(expect.stringMatching(/Cannot subscribe to cluster 'OnOff:missingAttribute' for device 'light1'/));
      getDeviceByIdSpy.mockRestore();
    });
  });

  describe('frontend API (onFetch)', () => {
    beforeEach(() => {
      platform.messages = [];
      platform.outgoing = [];
      platform.deviceData.clear();
      platform.isConfigured = false;
    });

    it('should record incoming message fields newest first', () => {
      handleMqttMessage(platform, `${config.topic}/dev1/write/root`, JSON.stringify({ a: 1 }));
      const [msg] = platform.getApiMessages();
      expect(msg).toMatchObject({
        topic: `${config.topic}/dev1/write/root`,
        deviceId: 'dev1',
        subTopic: 'write',
        endpointName: 'root',
        payload: JSON.stringify({ a: 1 }),
      });
      expect(typeof msg.time).toBe('number');
    });

    it('should cap the message buffer at MAX_MESSAGES and drop the oldest', () => {
      for (let i = 0; i <= MqttPlatform.MAX_MESSAGES; i += 1) {
        handleMqttMessage(platform, `${config.topic}/cap-${i}/write/root`, JSON.stringify({ i }));
      }
      expect(platform.messages.length).toBe(MqttPlatform.MAX_MESSAGES);
      const messages = platform.getApiMessages();
      expect(messages).toHaveLength(MqttPlatform.MAX_MESSAGES);
      expect(messages[0].topic).toBe(`${config.topic}/cap-${MqttPlatform.MAX_MESSAGES}/write/root`);
      expect(messages.some((m) => m.topic === `${config.topic}/cap-0/write/root`)).toBe(false);
    });

    it('should retain config, state and subscribe payloads for a device', () => {
      const createDeviceSpy = vi.spyOn(platform, 'createDevice').mockImplementation(() => {});
      handleMqttMessage(
        platform,
        `${config.topic}/lamp/config/root`,
        JSON.stringify({ deviceTypes: ['OnOffLight'], clusters: { BridgedDeviceBasicInformation: { nodeLabel: 'Lamp' } } }),
      );
      handleMqttMessage(platform, `${config.topic}/lamp/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      handleMqttMessage(platform, `${config.topic}/lamp/subscribe/root`, JSON.stringify({}));
      const devices = platform.getApiDevices();
      expect(devices).toHaveLength(1);
      expect(devices[0]).toMatchObject({ deviceId: 'lamp', name: 'Lamp' });
      expect(devices[0].config?.payload).toMatchObject({ deviceTypes: ['OnOffLight'] });
      expect(devices[0].state?.payload).toMatchObject({ OnOff: { onOff: true } });
      expect(devices[0].subscribe?.payload).toEqual({});
      createDeviceSpy.mockRestore();
    });

    it('should default the device name to the deviceId when no config has been seen', () => {
      handleMqttMessage(platform, `${config.topic}/sensorX/state/root`, JSON.stringify({ OnOff: { onOff: false } }));
      const devices = platform.getApiDevices();
      expect(devices[0]).toMatchObject({ deviceId: 'sensorX', name: 'sensorX' });
      expect(devices[0].config).toBeNull();
      expect(devices[0].subscribe).toBeNull();
    });

    it('should sort devices by deviceId', () => {
      handleMqttMessage(platform, `${config.topic}/zeta/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      handleMqttMessage(platform, `${config.topic}/alpha/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      expect(platform.getApiDevices().map((d) => d.deviceId)).toEqual(['alpha', 'zeta']);
    });

    it('should remove retained device data when a config payload is empty', () => {
      const createDeviceSpy = vi.spyOn(platform, 'createDevice').mockImplementation(() => {});
      const destroyDeviceSpy = vi.spyOn(platform, 'destroyDevice').mockImplementation(() => {});
      handleMqttMessage(platform, `${config.topic}/temp/config/root`, JSON.stringify({ deviceTypes: ['OnOffLight'], clusters: {} }));
      expect(platform.getApiDevices()).toHaveLength(1);
      handleMqttMessage(platform, `${config.topic}/temp/config/root`, '');
      expect(platform.getApiDevices()).toHaveLength(0);
      expect(destroyDeviceSpy).toHaveBeenCalledWith('temp');
      createDeviceSpy.mockRestore();
      destroyDeviceSpy.mockRestore();
    });

    it('should serve devices and messages via onFetch and return undefined for unknown routes', async () => {
      handleMqttMessage(platform, `${config.topic}/dev1/write/root`, JSON.stringify({ a: 1 }));
      handleMqttMessage(platform, `${config.topic}/dev2/state/root`, JSON.stringify({ OnOff: { onOff: true } }));
      await expect(platform.onFetch('GET', 'devices')).resolves.toEqual(platform.getApiDevices());
      await expect(platform.onFetch('GET', 'messages')).resolves.toEqual(platform.getApiMessages());
      await expect(platform.onFetch('GET', 'unknown')).resolves.toBeUndefined();
      await expect(platform.onFetch('GET')).resolves.toBeUndefined();
      await expect(platform.onFetch('POST', 'devices')).resolves.toBeUndefined();
      expect(loggerDebugSpy).toHaveBeenCalledWith(expect.stringMatching(/Fetching /));
    });

    it('should record outgoing messages published on the write path', () => {
      mqttService.emit('published', `${config.topic}/lamp/write/root`, JSON.stringify({ OnOff: { onOff: true } }));
      const outgoing = platform.getApiOutgoing();
      expect(outgoing).toHaveLength(1);
      expect(outgoing[0]).toMatchObject({
        topic: `${config.topic}/lamp/write/root`,
        deviceId: 'lamp',
        subTopic: 'write',
        endpointName: 'root',
        payload: JSON.stringify({ OnOff: { onOff: true } }),
      });
    });

    it('should ignore outgoing publishes on a topic that does not match the expected format', () => {
      mqttService.emit('published', 'invalid/topic', 'payload');
      expect(platform.getApiOutgoing()).toHaveLength(0);
    });

    it('should cap the outgoing buffer at MAX_MESSAGES and drop the oldest', () => {
      for (let i = 0; i <= MqttPlatform.MAX_MESSAGES; i += 1) {
        mqttService.emit('published', `${config.topic}/out-${i}/write/root`, JSON.stringify({ i }));
      }
      expect(platform.outgoing.length).toBe(MqttPlatform.MAX_MESSAGES);
      const outgoing = platform.getApiOutgoing();
      expect(outgoing[0].topic).toBe(`${config.topic}/out-${MqttPlatform.MAX_MESSAGES}/write/root`);
      expect(outgoing.some((m) => m.topic === `${config.topic}/out-0/write/root`)).toBe(false);
    });

    it('should serve outgoing messages via onFetch', async () => {
      mqttService.emit('published', `${config.topic}/lamp/write/root`, JSON.stringify({ OnOff: { onOff: false } }));
      await expect(platform.onFetch('GET', 'outgoing')).resolves.toEqual(platform.getApiOutgoing());
    });

    it('should return the formatted device state from getApiState', () => {
      const mockDevice = { state: { OnOff: { onOff: true }, level: 254n } };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      expect(platform.getApiState('light1')).toBe(JSON.stringify({ OnOff: { onOff: true }, level: '254' }, null, 2));
      getDeviceByIdSpy.mockRestore();
    });

    it('should return null from getApiState when the device is unknown', () => {
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockImplementation(() => null);
      expect(platform.getApiState('missing')).toBeNull();
      getDeviceByIdSpy.mockRestore();
    });

    it('should serve device state via onFetch and ignore the state route without an id', async () => {
      const mockDevice = { state: { OnOff: { onOff: false } } };
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore accessing inherited method for testing
      const getDeviceByIdSpy = vi.spyOn(platform, 'getDeviceById').mockReturnValue(mockDevice);
      await expect(platform.onFetch('GET', 'state', { id: 'light1' })).resolves.toBe(platform.getApiState('light1'));
      await expect(platform.onFetch('GET', 'state')).resolves.toBeUndefined();
      getDeviceByIdSpy.mockRestore();
    });
  });
});
