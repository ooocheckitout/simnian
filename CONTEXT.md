# Simnian

Interactive, unofficial step-by-step 3D guides for assembling sim racing hardware.

## Guide

**Assembly**:
A product the user builds by following a guide, such as the Sim-Lab GT1-EVO.
_Avoid_: Rig, cockpit, product, project

**Manual**:
The manufacturer's original PDF. Every label, quantity and quote comes from it verbatim.
_Avoid_: Instructions, booklet

**Page**:
A page number in the Manual's PDF. It identifies a Step and orders everything in the Model. When one page holds several Steps, a decimal tells them apart: 7.2 is the second Step on page 7.

**Step**:
One stage of an Assembly, based on exactly one Page. Users see its position in the guide as the step number.
_Avoid_: Stage, slide

**Finished Step**:
A Step that shows the complete Assembly with no animation, such as the opening and closing Steps.

**Step Item**:
One row of a Step's list: label and quantity, with a Part Number when the Manual gives one.
_Avoid_: Material, component

**Box**:
The Parts and Tools the user counts in the first Step, grouped as the Manual groups them.

**Tool**:
Something the user needs to build but that does not stay in the Assembly.

**Dimension**:
A distance the user must measure, drawn as a line on the Model.
_Avoid_: Measure, ruler

## Model

**Model**:
All the Parts of an Assembly, in millimetres. X runs from seat to pedals, Y up, Z to the driver's right.

**Part**:
One physical piece in the Model. It appears on a Page and moves in one Phase.
_Avoid_: Component, mesh, object

**Part Number**:
The Manual's identifier for a kind of Part, such as `A17`. Many Parts share one Part Number. When the Manual gives none, a short name such as `T-Nut` stands in.
_Avoid_: ID, SKU

**Finish**:
The colour and surface of a Part that is already built, such as black aluminium.
_Avoid_: Material, texture

**Approach**:
The offset from which a Part travels to its final position.

**Slot Entry**:
The tilting path a slot-nut follows into a profile slot, used instead of an Approach.

**Subassembly**:
Parts built together away from the frame at a park offset until their dock Page.
_Avoid_: Group, module

**Dock**:
The moment a Subassembly moves from its park offset into the frame.

**Hinge**:
The joint a Subassembly turns around when it docks, such as the legs of a folding stand.
_Avoid_: Pivot, swing

## Playback

**Phase**:
One kind of action within a Step, such as adding washers or tightening bolts. Phases always run in the same order.
_Avoid_: Action, stage

**Timeline**:
The Phases that occur in one Step, with their share of its duration.

**Progress**:
The position in a Timeline, from 0 (Parts laid out) to 1 (Step built).

**Close-up**:
The round view that magnifies one small Part of the running Phase.
_Avoid_: Zoom

**Focus**:
Aiming the camera at the Parts of the current Step. They are yellow, the rest keep their Finish.
