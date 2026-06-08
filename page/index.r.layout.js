import * as hmUI from "@zos/ui";
import { px } from "@zos/utils";
import { getDeviceInfo } from "@zos/device";

export const { width: DEVICE_WIDTH } = getDeviceInfo();

export const HOURS_TEXT = {
  x: 0,
  y: px(150),
  w: DEVICE_WIDTH,
  h: px(60),
  color: 0xffffff,
  text_size: px(50),
  align_h: hmUI.align.CENTER_H,
};

export const SUB_BUTTON = {
  x: px(80),
  y: px(240),
  w: px(120),
  h: px(60),
  text: "-1h",
  color: 0xffffff,
  normal_color: 0x333333,
  press_color: 0x555555,
  radius: px(12),
};

export const ADD_BUTTON = {
  x: px(280),
  y: px(240),
  w: px(120),
  h: px(60),
  text: "+1h",
  color: 0xffffff,
  normal_color: 0x333333,
  press_color: 0x555555,
  radius: px(12),
};

export const TOGGLE_BUTTON = {
  x: Math.round((DEVICE_WIDTH - px(200)) / 2),
  y: px(340),
  w: px(200),
  h: px(60),
  color: 0xffffff,
  press_color: 0x555555,
  radius: px(12),
};