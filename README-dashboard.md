# FloodWatch Dashboard

A responsive, dependency-free dashboard demo for the IoT Flood Monitoring and Early-Warning System. It provides a status overview, simulated ultrasonic and float-switch readings, a rolling distance chart, configurable-in-code alert thresholds, and a recent activity log.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required. Select **Simulate reading** to generate demo sensor readings and see the dashboard update.

## Important: demo only

The dashboard is not connected to an Arduino UNO Q or any live device. It generates simulated data in the browser and must not be used for real-world flood monitoring or emergency decisions. The threshold values in `app.js` are example defaults, not validated site-specific safety limits.

## Connect real telemetry

Replace `simulateReading()` in `app.js` with a trusted data source (for example, a local service on the device) and pass validated readings to `addReading({ distanceCm, floatTriggered })`. Add authentication, transport security, input validation, and stale-data handling before exposing any telemetry service beyond the local device.
