# P7b: module coupling and unreferenced functions (computed by `tools/audit/p7_coupling.py`; heuristic, see the header)

73 modules, 1178 top-level definitions.

## 1. Coupling (modules used / used by), most coupled first

| module | uses | used by |
|---|---|---|
| 01_config | 10 | 63 |
| 02_utils | 1 | 60 |
| 16a_render_env | 13 | 43 |
| 10b_variants | 24 | 27 |
| 05_view | 1 | 49 |
| 08_fx | 5 | 43 |
| 19_main | 35 | 13 |
| 17a_ui_core_hud | 18 | 27 |
| 07b_meta | 18 | 26 |
| 09_combat | 21 | 22 |
| 04_audio | 4 | 35 |
| 03_input | 16 | 22 |
| 07c_runlog | 14 | 23 |
| 16h_world_objects | 25 | 12 |
| 16l_art_profile_big | 11 | 24 |

## 2. Defined once, never mentioned again in src/ (8)

changedPart (17c_ui_boons), drawStaffChargeArc (16o_art_staff), drawStaffHudGlyph (16o_art_staff), lookSide (16v_art_rig), specialCooldownBase (17a_ui_core_hud), staffFull (10_player), talAny (10c_talents), talName (10c_talents)

## 3. Mentioned only by tests/regression.js besides the definition (6)

cardFits (17l_card_text), cardPlain (17l_card_text), deadlineLeft (07d_pact), occPose0 (16v_art_rig), variantOf (10b_variants), variantUnlocked (10b_variants)

# complete
