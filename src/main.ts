import { Component, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { appConfig } from "./app/app.config";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  template: ` <router-outlet>`,
  imports: [RouterOutlet]
})
export class App {
   constructor() {
      console.log("App component initialized");
   }
}

bootstrapApplication(App, appConfig)  .catch((err) => console.error(err));
