# Set up the Coach morning Shortcut

Garmin doesn't let web pages read its data directly (a browser safety rule called CORS).
The Shortcuts app on your iPhone isn't a web page, so it can. Each morning this Shortcut asks Garmin
for the last 4 weeks of sleep, HRV, resting heart rate and Body Battery, your VO2 max, and your recent
workouts (with heart-rate zones, training load and running cadence), and copies the answer.
You open Coach and tap **Load Garmin data**.

Your Garmin key stays inside this Shortcut on your phone. It is never sent to the app's website or to GitHub.

Takes about 15 minutes, once.

**Already built the first version (before 5 December)?** Skip to
[Update your Shortcut](#update-your-shortcut-december-2026) at the end. It takes about 10 minutes.

## Before you start

You need your Garmin **Personal API key**. On a computer, sign in at
<https://connect.garmin.com/app/settings/personalApiToken>, click **Create Key**, choose **1 year**,
and copy the key. Garmin shows it only once.

## Build the Shortcut

Open the **Shortcuts** app, tap **+** at the top right, and name the shortcut **Coach morning**.
Add each action below with the search bar at the bottom. Wherever it says *[Name]*, tap in the field,
then pick that variable from the bar above the keyboard (or choose **Select Variable**).

1. **Text**. Paste your Garmin key into it.
2. **Set Variable**. Name it `Key`. Input: *Text*.
3. **Get Contents of URL**. URL:
   `https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token`
   Tap the arrow to show more options:
   - Method: **POST**
   - Headers: **Add new header**. Key `Authorization`, value `ApiKey ` (with a space) followed by *[Key]*.
4. **Set Variable**. Name it `Token`.
5. **Date** (it says *Current Date*).
6. **Format Date**. Date format: **Custom**, format string `yyyy-MM-dd`.
7. **Set Variable**. Name it `Day`.
8. **Adjust Date**. Make it read **Subtract** `27` **days** from **Current Date**
   (tap the blue words to change them; see the update section below for the exact taps).
9. **Format Date**. Date: *Adjusted Date*. Date format: **Custom**, format string `yyyy-MM-dd`.
10. **Set Variable**. Name it `From`.
11. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/usersummary-service/v2/dailysummaries?startDate=`*[From]*`&endDate=`*[Day]*
    Method **GET**. Header `Authorization`, value `Bearer ` (with a space) followed by *[Token]*.
12. **Set Variable**. Name it `Summary`.
13. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/sleep-service/sleep/dailySleepSummariesByDate?startDate=`*[From]*`&endDate=`*[Day]*
    Same header as step 11.
14. **Set Variable**. Name it `Sleep`.
15. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/hrv-service/hrv/daily/`*[From]*`/`*[Day]*
    Same header.
16. **Set Variable**. Name it `HRV`.
17. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/activitylist-service/activities/search/activities?start=0&limit=60`
    Same header.
18. **Set Variable**. Name it `Acts`.
19. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/metrics-service/metrics/maxmet/daily/`*[From]*`/`*[Day]*
    Same header.
20. **Set Variable**. Name it `VO2`.
21. **Text**. Type exactly this, putting the variables where shown:

    `{"coach":"garmin","date":"`*[Day]*`","summary":`*[Summary]*`,"sleep":`*[Sleep]*`,"hrv":`*[HRV]*`,"acts":`*[Acts]*`,"vo2":`*[VO2]*`}`

    Type the quote marks as plain `"`. If your keyboard turns them into curly “ ”, the app fixes that
    itself, but you can also switch it off in Settings > General > Keyboard > Smart Punctuation.

22. **Copy to Clipboard**.
23. **Show Notification**. Text: `Garmin data ready. Open Coach and tap Load.`

Tip: a quick way to make steps 13, 15, 17 and 19 is to long-press step 11, choose **Duplicate**, drag the copy
down and change only the URL.

## Try it

Tap ▶ to run it. The first time, iPhone asks to allow connecting to `personal.connectapi.garmin.com`:
choose **Always Allow**. Then open Coach and tap **Load Garmin data** on Today, and **Paste** when iPhone asks.

If the app says some readings are missing, or shows "–", tell Claude which ones.
(Garmin's answers don't always use the same names, and they may need a small fix in the app.)

## If the app says something is wrong

The app's message names the problem: the clipboard is empty, it holds something else, the text isn't in the
right shape (with the spot it got stuck), or Garmin didn't answer for one part.

To see exactly what the Shortcut copied, add a **Quick Look** action at the very end and run it again.
It shows only health data, never your key or token, so it's safe to screenshot. Remove Quick Look afterwards.

## Run it every morning

In Shortcuts, open the **Automation** tab, tap **+**, choose **Time of Day**, set **06:50**, **Daily**,
choose **Run Immediately**, then pick **Coach morning**.

## When the key expires

Garmin emails you about a week before. Create a new key the same way and paste it into step 1.

## What the app does with each part

| Part | What Garmin sends | How the app uses it |
| --- | --- | --- |
| Summary (4 weeks) | Resting heart rate, Body Battery, stress, steps per day | Readiness light. Your "normal" resting HR is the average of the 7 days before today, so it works from the first load. |
| Sleep (4 weeks) | Sleep time, stages, sleep score per night | Readiness light and sleep trends. |
| HRV (4 weeks) | Overnight HRV, status and your normal range per night | Readiness light: the strongest sign of GO, EASY or REST. |
| Acts (last 60 workouts) | Per workout: time in each heart-rate zone, Garmin training load and training effect, running cadence, stride length, ground contact time, vertical ratio, VO2 max | Load balance (last 7 days vs your 4-week normal), "no two hard days in a row" from what you really did, a warning when an easy run was too hard, and a cadence check. |
| VO2 max (4 weeks) | Garmin's daily VO2 max for running | VO2 max trend and race time predictions on Progress. |

**Not available from Garmin's free Personal API:** Garmin's own Training Readiness score, recovery time,
training status, and race predictor. The app's readiness light and its own race predictions (from your VO2 max)
fill those gaps.

The safety rules only ever make training easier. The ramp guard (+10% a week at most) stays in charge of how much
you run.

## Update your Shortcut (December 2026)

Do this once, on your iPhone, if you built the Shortcut before 5 December. It adds 4 weeks of history,
heart-rate zones, training load, cadence and VO2 max. Your key stays where it is: you don't need it again.

Open **Shortcuts**, tap the **⋯** on the **Coach morning** tile to open the editor.

### A. Add a "4 weeks ago" date (3 new actions)

1. Tap the search bar at the bottom (**Search for apps and actions**), type `Adjust Date`, tap **Adjust Date**.
   It's added at the very bottom of the shortcut.
2. Press and hold the new **Adjust Date** action, drag it up, and drop it just under the action
   **Set variable Day to Formatted Date** (that's step 7, the first *Set Variable* after the date).
3. On the Adjust Date action, it reads something like **Add 0 seconds to Date**:
   - Tap **Add** and choose **Subtract**.
   - Tap **0** and type `27`.
   - Tap **seconds** and choose **days**.
   - Tap the blue **Date** (it may already say *Formatted Date*) and choose **Current Date**.
     If you only see *Select Variable*, tap it and pick **Current Date**.
   It should now read **Subtract 27 days from Current Date**.
4. Search `Format Date`, tap it, and drag it just under **Adjust Date**.
   - Tap its blue date field and choose **Adjusted Date**.
   - Tap the **▸** arrow, set **Date Format** to **Custom**, and type `yyyy-MM-dd` in **Format String**
     (small y, capital M, small d).
5. Search `Set Variable`, tap it, and drag it just under the new Format Date.
   - Tap **Variable Name**, type `From`, tap **Done**.
   - Its input should say *Formatted Date*. If not, tap the input and choose **Formatted Date**.

### B. Change four addresses

In each Get Contents of URL action below, tap the URL to edit it. To put a variable in, place the cursor where
it goes, then tap the variable's name in the bar above the keyboard (or tap **Select Variable** and pick it).
To remove an old blue variable bubble, put the cursor right after it and tap ⌫.

1. **Daily summary** (the one ending `dailysummaries?startDate=…`): change only the first variable.
   Delete the *Day* bubble after `startDate=` and put **From** there. It should read:
   `…/usersummary-service/v2/dailysummaries?startDate=`*[From]*`&endDate=`*[Day]*
2. **Sleep** (the one with `dailySleep?date=`): replace the whole address with
   `https://personal.connectapi.garmin.com/sleep-service/sleep/dailySleepSummariesByDate?startDate=`*[From]*`&endDate=`*[Day]*
   Easiest: select all text in the field and delete it, type the part before `startDate=` up to and including the `=`,
   insert **From**, type `&endDate=`, insert **Day**.
3. **HRV** (the one with `hrv-service/hrv/`): it ends with *[Day]*. Put the cursor just before the *Day* bubble and add
   `daily/`, then insert **From**, then type `/`. It should read:
   `https://personal.connectapi.garmin.com/hrv-service/hrv/daily/`*[From]*`/`*[Day]*
4. **Activities** (the one ending `limit=20`): change `20` to `60`.

Leave every header as it is.

### C. Add VO2 max (2 new actions)

1. Press and hold the **HRV** Get Contents of URL action, choose **Duplicate**. A copy appears under it.
2. Drag the copy down to just above the last **Text** action (the long one that starts with `{"coach"`).
3. Edit its address: replace `hrv-service/hrv/daily/` with `metrics-service/metrics/maxmet/daily/`, keeping the
   **From** and **Day** bubbles. It should read:
   `https://personal.connectapi.garmin.com/metrics-service/metrics/maxmet/daily/`*[From]*`/`*[Day]*
4. Search `Set Variable`, tap it, drag it just under that copy, and name it `VO2`.

### D. Change the last Text action

Tap at the very end of the long Text action, just before the final `}`. Type `,"vo2":` then insert the **VO2**
variable. The end of the text should now read:

`…,"acts":`*[Acts]*`,"vo2":`*[VO2]*`}`

### E. Try it

Tap ▶. iPhone may ask again to allow connecting to `personal.connectapi.garmin.com`: choose **Always Allow**.
Open Coach and tap **Load Garmin data**. The message should say something like
*"4 of 4 readings, plus 27 earlier days and 60 activities. VO2 max 48"*.

If a part fails, the app names it (for example *"Garmin didn't answer for: VO2 max"*). Tell Claude which one,
and add a **Quick Look** action at the end to screenshot what Garmin sent (it shows health data only, never your key).
