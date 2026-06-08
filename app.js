
import { log as Logger } from "@zos/utils";

//app.js is the entry point of the application. It initializes the global data and sets up the local storage for the app. 
//It also handles the creation of the app and loads any existing data from the local storage when the app is created.

import LocalStorage from "./utils/storage";

const logger = Logger.getLogger("auto-sleep-alarm");
const fileName = "alarm_data.txt"; //storage file

App({
  //global data object to store app state and config
  globalData: {
    hours: 8,
    isActive: false,
    alarmId: null,
    localStorage: null,
  },
  //onCreate is called when the app is created. It initializes the local storage and loads any existing data from it
  onCreate() {
    try {
      //store the local storage instance in global data for easy access across the app
      this.globalData.localStorage = new LocalStorage(fileName);
      //get existing data from local storeage, otherwise use default values
      const { hours = 8, isActive = false, alarmId = null } = this.globalData.localStorage.get();
      //set global vars
      this.globalData.hours = hours;
      this.globalData.isActive = isActive;
      this.globalData.alarmId = alarmId;
    } catch (e) {
      logger.log("--->e:", e);
    }
  }
});