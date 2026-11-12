# P6: visual style literals (computed by `tools/audit/p6_style.py` from src/16*.js, src/17*.js, src/08_fx.js)

1873 colour literals, 967 distinct; 496 lineWidth literals (38 distinct); 22 font sizes (8 distinct).

## 1. Colour families (hue / lightness clusters)

| family | uses | distinct | most used (r,g,b x uses) |
|---|---|---|---|
| grey / white / black | 468 | 170 | #ffffff x151, #000000 x65, #04020a x13, #07040d x11, #e9fdff x7, #06040e x5 |
| orange | 359 | 210 | #ffc56b x17, #ff7828 x10, #ffd68c x9, #ffd27a x8, #ff8c3c x8, #ffe2b0 x8 |
| red | 303 | 126 | #ff3c5f x51, #ff2d55 x41, #ff5a78 x24, #ff786e x7, #ff3d6e x6, #ff3c6e x6 |
| gold / yellow | 223 | 115 | #ffe08a x21, #ffd66e x10, #fff0c8 x9, #f4e27a x9, #ffe68c x7, #ffd36b x7 |
| violet | 167 | 105 | #826ed2 x11, #120d22 x8, #be8cff x5, #ebd7ff x4, #c8bee6 x4, #c9a8ff x4 |
| blue | 126 | 98 | #96c8ff x6, #8fd8ff x5, #8cd2ff x3, #3f8fc4 x3, #c8d7ff x3, #becdff x3 |
| cyan | 122 | 58 | #5ff3ff x38, #78e6ff x7, #dffcff x5, #78f0ff x4, #c8f0ff x3, #aaf5ff x3 |
| green | 96 | 77 | #62e39a x4, #d8f27a x3, #d6ffe6 x3, #4f7a3e x2, #d7f0b0 x2, #7fe0a0 x2 |
| magenta | 9 | 8 | #ff7ad9 x2, #5a1a4a x1, #ffa6ea x1, #5a1f3a x1, #24101e x1, #28141e x1 |

## 2. Line widths

0.55 x2, 0.65 x1, 0.7 x5, 0.8 x9, 0.9 x11, 1 x61, 1.1 x11, 1.2 x51, 1.3 x10, 1.4 x21, 1.5 x41, 1.6 x31, 1.7 x2, 1.8 x9, 2 x94, 2.2 x10, 2.4 x13, 2.5 x26, 2.6 x9, 2.8 x2, 3 x28, 3.2 x1, 3.4 x3, 3.6 x1, 3.8 x2, 4 x8, 4.2 x3, 4.4 x5, 4.5 x3, 4.6 x2, 5 x8, 5.4 x1, 5.5 x1, 6 x1, 6.5 x1, 7 x5, 9 x3, 10 x1

## 3. Font sizes (px)

10 x1, 11 x5, 12 x8, 13 x3, 14 x2, 15 x1, 24 x1, 92 x1

## 4. Per module (colours / lineWidth / font sizes)

| module | colours | lineWidth | fonts |
|---|---|---|---|
| 16h_world_objects | 213 | 46 | 2 |
| 16l_art_profile_big | 167 | 31 | 0 |
| 16a_render_env | 137 | 51 | 0 |
| 16q_art_court_foes | 92 | 29 | 0 |
| 16u_art_look | 91 | 23 | 0 |
| 16v_art_rig | 77 | 35 | 0 |
| 17d_ui_screens | 75 | 14 | 4 |
| 16n_art_profile_deep | 74 | 15 | 0 |
| 17c_ui_boons | 71 | 20 | 2 |
| 16f_boss_kiln | 70 | 17 | 0 |
| 16d_warden_art_ui | 67 | 11 | 0 |
| 17b_ui_hub | 67 | 31 | 1 |
| 17j_hud_bar | 64 | 14 | 2 |
| 16p_art_court | 63 | 20 | 0 |
| 16m_art_profile_crypt | 60 | 24 | 0 |
| 16r_boss_king | 58 | 11 | 0 |
| 16j_boss_thornmother | 51 | 16 | 0 |
| 16k_art_profile | 45 | 18 | 0 |
| 17m_ui_talents | 44 | 8 | 2 |
| 17e_ui_pact | 39 | 7 | 1 |
| 17h_ui_goals | 32 | 3 | 0 |
| 16s_art_thorn_parts | 27 | 4 | 0 |
| 17f_ui_forge | 27 | 7 | 0 |
| 17i_ui_controls | 25 | 4 | 3 |
| 16o_art_staff | 23 | 15 | 0 |
| 17a_ui_core_hud | 21 | 6 | 4 |
| 17l_card_text | 21 | 2 | 1 |
| 16i_art_root_foes | 15 | 4 | 0 |
| 16t_art_pact | 15 | 5 | 0 |
| 16g_art_cinder_foes | 12 | 0 | 0 |
| 16e_status_fx | 11 | 5 | 0 |
| 16w_art_tells | 11 | 0 | 0 |
| 17n_talent_icons | 5 | 0 | 0 |
| 08_fx | 2 | 0 | 0 |
| 16b_art_core_player | 1 | 0 | 0 |
| 16c_art_crypt_foes | 0 | 0 | 0 |
| 17k_boon_glyphs | 0 | 0 | 0 |

Caveats: colours built at run time (palette tables, `rgbOf`, string concatenation of variables) are not seen; a literal used in a palette table counts once.

# complete
