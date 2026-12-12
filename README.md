# ChalkOS · Turn a whiteboard sketch into a live experiment

**Smart Education · iQOO 16 · Round 1 idea**

[Try the classroom demo](https://chalkos-iqoo.onrender.com/#demo) · [Launch a basketball](https://chalkos-iqoo.onrender.com/#physics) · [Open the interactive board](https://chalkos-iqoo.onrender.com/board.html)

## A question worth stopping class for

A teacher draws the path of a basketball. A student asks, “If I throw it higher, will it go farther?”

With a marker, the teacher can sketch another arc. To test the prediction, they usually have to switch to a separate simulation and recreate the example. ChalkOS would let the class run the experiment right where the question came up.

## The classroom experience

1. **Draw.** The teacher draws a launch point and a direction arrow on a whiteboard. The iQOO 16 camera reads the arrow’s angle. The teacher sets the speed.
2. **Predict.** A student marks where they expect the ball to land. The phone records that position against a projected distance scale.
3. **Test.** The teacher taps a projected Launch button. The phone calculates the trajectory and the projector draws it beside the prediction.
4. **Explain.** Compare 30° and 60° at 20 m/s. With level ground and no air resistance, both shots travel about 35.3 m. The higher shot stays in the air longer. Students can see why height and range are different.

The same interaction could support maths lessons. A teacher could write an equation, tap Graph or Solve, or ask Check to highlight the first incorrect step in a worked solution.

## Why a phone?

The proposed Android app combines a camera, microphone, processing and display output in one device a teacher can carry between classrooms. A projected image alone cannot detect where a student placed a mark.

| Component | Proposed role |
| --- | --- |
| Rear camera | Map four board corners, capture ink and locate a coloured marker cap. |
| On-device processing | Correct perspective, isolate new marks and run the physics model. Use a brief marker dwell to select projected buttons. |
| Microphone | Accept short commands such as “launch” and “reset” while the teacher is writing. |
| Display output | Send the aligned graphics to a compatible projector or casting receiver. |
| Optional AI service | Interpret selected handwritten maths and suggest feedback. Keep the physics calculations local. |

## What works today

The browser prototype includes four guided quadratic examples, graphing, solution steps, answer checking, a projectile simulator, digital drawing, local saving and PNG export. The maths examples use preset equations. The browser demo works without classroom hardware.

## What we will build and test first

Start with a fixed phone, a whiteboard, a projector and a coloured marker. Calibrate the four corners, capture a launch arrow and a predicted landing point, then project the calculated flight. Test marker detection with the projection briefly blanked to keep projected graphics out of the camera capture.

Measure angle error against known drawings, missed selections, projection alignment and time from selection to animation under different classroom lighting. Camera input, projector alignment, voice commands and handwriting AI still require implementation and testing on the iQOO 16.

## Who benefits?

Schools and coaching centres with existing projectors could reuse their whiteboards and share a phone kit across rooms. Students can make and test predictions together without individual devices. A classroom pilot would compare setup time and the number of students who can explain the result before and after the activity.
