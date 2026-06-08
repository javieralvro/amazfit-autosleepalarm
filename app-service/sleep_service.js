import * as alarm from "@zos/alarm";
import { Sleep } from "@zos/sensor";
import { log as Logger } from "@zos/utils";

const logger = Logger.getLogger("sleep-service");

//dynamic polling
const CHECKING_INTERVAL_S = 5 * 60;  // 5 minutes while still trying to sleep
const SLEEPING_INTERVAL_S = 10 * 60; // 10 minutes while sleeping
const MAX_WAKE_CYCLES = 6;           // max number of "awake" detections before confirming wake up

AppService({
  onInit(param) {
    try {
      if (!param) return;
      const globalData = getApp()._options.globalData;
      if (globalData && globalData.isActive === false) return;

      const sleepSensor = new Sleep();
      sleepSensor.updateInfo();
      const status = sleepSensor.getSleepingStatus();
      
      let targetTime = 0;
      let wakeCycles = 0;

      if (param !== 'check_sleep') {
        const parts = param.split('_');
        targetTime = parseInt(parts[0]) || 0;
        wakeCycles = parseInt(parts[1]) || 0;
      }

      if (status > 0) {
        //user is sleeping, reset wake cycle counter
        wakeCycles = 0;

        if (!targetTime) {
          //first time we detect sleep, set the target wake time based on the configured hours
          const data = globalData.localStorage?.get() || {};
          const hours = data.hours || 8;
          targetTime = Date.now() + (hours * 60 * 60 * 1000);
          logger.log(`[Service] Sleep detected! Target set to ${hours}h.`);
        }
        
        //time left until the target wake time in seconds
        const timeLeftS = Math.floor((targetTime - Date.now()) / 1000);
        
        //in the last minutes before the target wake time
        if (timeLeftS <= SLEEPING_INTERVAL_S) {
          alarm.set({ url: 'page/index', delay: Math.max(1, timeLeftS), param: 'wake_up' });
        } else {
          alarm.set({ url: 'app-service/sleep_service', delay: SLEEPING_INTERVAL_S, param: `${targetTime}_${wakeCycles}` });
        }

      } else {
        //user is not sleeping, keep checking until we detect sleep
        if (targetTime) {
          //if we had already detected sleep before, count this as a wake cycle
          wakeCycles++;
          logger.log(`[Service] Awake detected. Cycle: ${wakeCycles}/${MAX_WAKE_CYCLES}`);

          if (wakeCycles >= MAX_WAKE_CYCLES) {
            //user has been awake for too many cycles, consider them definitively awake and deactivate the system
            if (globalData && globalData.localStorage) {
              const data = globalData.localStorage.get() || {};
              globalData.localStorage.set({ ...data, isActive: false });
            }
            logger.log("[Service] Woke up definitively. System deactivated.");
          } else {
            //user is awake but we are still checking for sleep, set the next check with the updated wake cycle count
            alarm.set({ url: 'app-service/sleep_service', delay: SLEEPING_INTERVAL_S, param: `${targetTime}_${wakeCycles}` });
          }
        } else {
          //user is awake and we haven't detected sleep yet, keep checking
          alarm.set({ url: 'app-service/sleep_service', delay: CHECKING_INTERVAL_S, param: 'check_sleep' });
        }
      }
    } catch (e) {
      logger.log("[Service] ERROR: " + e);
    }
  },
  
  onDestroy() {}
});