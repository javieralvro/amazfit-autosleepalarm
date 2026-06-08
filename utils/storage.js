import { statSync, writeFileSync, readFileSync } from "@zos/fs";
//filesystem imports

export default class LocalStorage {
  //app constructor
  constructor(fileName = "") {
    this.fileName = fileName;
    this.contentObj = {};
  }

  //write data on the watch
  set(obj) {
    writeFileSync({
      path: this.fileName,
      data: JSON.stringify(obj), //vars translation to json
      options: {
        encoding: "utf8",
      },
    });
  }

  //read data 
  get() {
    //does this file exist?
    const fStat = statSync({
      path: this.fileName,
    });
    //if it exists, read the content
    if (fStat) {
      try {
        //parse the content to an object
        this.contentObj = JSON.parse(
          readFileSync({
            path: this.fileName,
            options: {
              encoding: "utf8",
            },
          })
        );
      } catch (error) {
        this.contentObj = {};
      }
    }
    //return the JSON object
    return this.contentObj;
  }
}