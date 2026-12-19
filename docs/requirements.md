# Software requirements for the prototype
| ID | Behavior | Acceptance check |
|---|---|---|
| FR01 | Virtual scenarios | Sunny daily GO, foggy/smoggy SKIP |
| FR02 | Three fabrics | Sunny razai WAIT with lighter recommendation |
| FR03 | Score | 0–100 index; severe conditions force zero |
| FR04 | Session | Start on GO, manually complete/cancel |
| FR05 | Location | Nearest snapshot region updates planner and insights |
| FR06 | Forecast warnings | Past/unknown data explicitly handled |
| FR07 | History | Local count and fabric breakdown update |
| FR08 | AI and speech | Mocked APIs; live inference requires AWS |
| FR09 | IoT demo | Verify matching simulation ID |
| FR10 | SNS alert | Trusted local wrapper and cooldown; confirm subscriber |
| FR11 | Daily alert handler | Forecast translated to SNS; external schedule required |

Constraints: no hardware, calibrated accuracy, multi-user history or production auth. Network required for external maps, forecast and AWS services. Preserve secrets outside Git, scoped permissions, provider terms and local-only cloud operations. Responsive and accessible behaviors require target-device checks; no formal compliance claim.
