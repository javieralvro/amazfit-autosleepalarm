//UI page

//UI library, UI sensor access, alarm API and logger utility imports
import * as hmUI from "@zos/ui";
import { Vibrator, VIBRATOR_SCENE_TIMER } from "@zos/sensor";
import * as alarm from "@zos/alarm";
import { log as Logger } from "@zos/utils";

//UI layout imports
import { HOURS_TEXT, SUB_BUTTON, ADD_BUTTON, TOGGLE_BUTTON } from "zosLoader:./index.[pf].layout.js";

//global vars, get logger instance and global data from app.js
const logger = Logger.getLogger("auto-sleep-alarm");
const globalData = getApp()._options.globalData;
const CHECK_INTERVAL_S = 30 * 60; // seconds between checks

Page({
  //state, holds references to UI elements and the active vibrator instance
  state: {
    hoursTextWidget: null,
    btnActivate: null,
    btnDeactivate: null,
    activeVibrator: null
  },

  onInit(param) {
    //handle the alarm trigger from the service
    if (param === 'wake_up') {
      //logger.log(`[System] ALARM TRIGGERED! Waking up...`);
      this.state.activeVibrator = new Vibrator();
      this.state.activeVibrator.setMode(VIBRATOR_SCENE_TIMER);
      this.state.activeVibrator.start();
      //logger.log(`[System] VIBRATION MOTOR IS ON`);
      
      globalData.isActive = false; 
      globalData.targetWakeTime = null;
      this.saveData();
    }
  },

  //save data to local storage
  saveData() {
    globalData.localStorage.set({
      hours: globalData.hours,
      isActive: globalData.isActive,
      targetWakeTime: globalData.targetWakeTime || null
    });
  },

  //handle toggle button click, activate or deactivate the alarm
  handleToggle(newActiveState) {
    //update global active state
    globalData.isActive = newActiveState;
    
    //if the user deactiavates the alarm, clear the target wake time
    if (!newActiveState) {
      globalData.targetWakeTime = null;
    }
    
    logger.log(`[UI] Toggled. Active state: ${globalData.isActive}`);
    this.saveData();
    this.updateUI();
    

    if (globalData.isActive && alarm && alarm.set) {
      //logger.log(`[System] Sending first silent check to background service...`);

      //set the alarm to trigger the sleep service every check interval seconds, with the 'check_sleep' parameter
      alarm.set({
        url: 'app-service/sleep_service',
        delay: CHECK_INTERVAL_S,
        param: 'check_sleep'
      });
    }
  },

  updateUI() {
    //update the hours text and toggle button visibility based on the current state
    if(this.state.hoursTextWidget) {
      this.state.hoursTextWidget.setProperty(hmUI.prop.TEXT, `${globalData.hours} Hours`);
      //hide the activate button if the alarm is active, and show the deactivate button, and vice versa
      this.state.btnActivate.setProperty(hmUI.prop.VISIBLE, !globalData.isActive);
      this.state.btnDeactivate.setProperty(hmUI.prop.VISIBLE, globalData.isActive);
    }
  },

  buildElement() {
    //draw the hour text
    this.state.hoursTextWidget = hmUI.createWidget(hmUI.widget.TEXT, {
      ...HOURS_TEXT,
      text: `${globalData.hours} Hours`
    });

    //substract hour button, minimum 1 hour
    hmUI.createWidget(hmUI.widget.BUTTON, {
      ...SUB_BUTTON,
      click_func: () => {
        if (globalData.hours > 1) {
          globalData.hours--;
          this.updateUI();
          this.saveData();
        }
      }
    });

    //add hour button, maximum 24 hours
    hmUI.createWidget(hmUI.widget.BUTTON, {
      ...ADD_BUTTON,
      click_func: () => {
        if (globalData.hours < 24) {
          globalData.hours++;
          this.updateUI();
          this.saveData();
        }
      }
    });

    this.state.btnActivate = hmUI.createWidget(hmUI.widget.BUTTON, {
      ...TOGGLE_BUTTON,
      text: 'Activate',
      normal_color: 0x00cc00,
      click_func: () => this.handleToggle(true)
    });

    this.state.btnDeactivate = hmUI.createWidget(hmUI.widget.BUTTON, {
      ...TOGGLE_BUTTON,
      text: 'Deactivate',
      normal_color: 0xcc0000,
      click_func: () => this.handleToggle(false)
    });

    this.updateUI();
  },

  build() {
    //load existing data before bulding the UI
    const stored = globalData.localStorage.get();
    if (stored.targetWakeTime) globalData.targetWakeTime = stored.targetWakeTime;
    if (stored.isActive !== undefined) globalData.isActive = stored.isActive;
    
    this.buildElement();
  },

  onDestroy() {
    //stop vibration if it's active when the page is destroyed
    if (this.state.activeVibrator) {
      this.state.activeVibrator.stop();
      //logger.log(`[System] VIBRATION MOTOR STOPPED`);
    }
  }
});