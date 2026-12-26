# Practical 11 notes

## Viva
1. **Why do you need JSON.stringify before saving an array?** localStorage stores strings. JSON.stringify converts an array into text that can be saved and later parsed.
2. **Why is try/catch around JSON.parse important?** Saved text may be missing or malformed. JSON.parse can throw, so catch the error and fall back to a safe empty value.
3. **Why is localStorage not suitable for a login token?** Any script running on the origin can read localStorage. A cross-site scripting flaw could expose a login token.

## Discussion
| Question | Answer |
| --- | --- |
| About how much can one site store? | Often around 5 MiB for localStorage per origin. Actual quotas and availability vary by browser and context. |
| What type can be stored directly? | String keys and string values. Other values need serialization. |
| How long does data last? | Usually until explicitly cleared, evicted or removed by browser policy. |
| Synchronous or asynchronous? | Web Storage is synchronous. Large operations can block the main thread. |
| Passwords or login tokens? | Avoid storing secrets there because same-origin scripts can read them. |
| How is sessionStorage different? | It is scoped to the origin and tab's page session, and normally ends when the tab closes. |

## Storage experiment
setItem converts a number to text. An object passed directly becomes a string such as [object Object]. Use JSON for structured data. The storage event fires in other documents sharing the storage area, so the writer already knows about its own change. The to-do page redraws without writing back on that event.

## Own design
The expense tracker saves dated entries in integer paise, shows the total, and imports or exports JSON. Import validates the file and asks before replacing current entries. Weather results expire after ten minutes and the page counts avoided geocoding and forecast requests.
