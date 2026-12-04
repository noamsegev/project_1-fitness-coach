# Set up the Coach morning Shortcut

Garmin doesn't let web pages read its data directly (a browser safety rule called CORS).
The Shortcuts app on your iPhone isn't a web page, so it can. Each morning this Shortcut asks Garmin
for last night's sleep, HRV, Body Battery and your recent activities, and copies the answer.
You open Coach and tap **Load Garmin data**.

Your Garmin key stays inside this Shortcut on your phone. It is never sent to the app's website or to GitHub.

Takes about 15 minutes, once.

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
8. **Get Contents of URL**. URL:
   `https://personal.connectapi.garmin.com/usersummary-service/v2/dailysummaries?startDate=`*[Day]*`&endDate=`*[Day]*
   Method **GET**. Header `Authorization`, value `Bearer ` (with a space) followed by *[Token]*.
9. **Set Variable**. Name it `Summary`.
10. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/sleep-service/sleep/dailySleep?date=`*[Day]*
    Same header as step 8.
11. **Set Variable**. Name it `Sleep`.
12. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/hrv-service/hrv/`*[Day]*
    Same header.
13. **Set Variable**. Name it `HRV`.
14. **Get Contents of URL**. URL:
    `https://personal.connectapi.garmin.com/activitylist-service/activities/search/activities?start=0&limit=20`
    Same header.
15. **Set Variable**. Name it `Acts`.
16. **Text**. Type exactly this, putting the variables where shown:

    `{"coach":"garmin","date":"`*[Day]*`","summary":`*[Summary]*`,"sleep":`*[Sleep]*`,"hrv":`*[HRV]*`,"acts":`*[Acts]*`}`

    Type the quote marks as plain `"`. If your keyboard turns them into curly “ ”, the app fixes that
    itself, but you can also switch it off in Settings > General > Keyboard > Smart Punctuation.

17. **Copy to Clipboard**.
18. **Show Notification**. Text: `Garmin data ready. Open Coach and tap Load.`

Tip: a quick way to make steps 10, 12 and 14 is to long-press step 8, choose **Duplicate**, drag the copy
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
