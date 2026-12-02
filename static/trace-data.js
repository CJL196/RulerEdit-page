window.rulerEditTraces = {
  "text": [
    {
      "title": "Raise the tabletop",
      "request": "I work on my laptop from this armchair, but the coffee table is too low. Raise the tabletop so that its height above the floor is 1.5 times the height of the top of the armchair's seat cushion.",
      "source": {
        "src": "static/hd/agent/d1-source.webp",
        "width": 1536,
        "height": 1024,
        "thumb": "static/hd/agent/d1-source-sm.webp",
        "thumbWidth": 480
      },
      "size": [
        768,
        512
      ],
      "frameBox": null,
      "supplied": null,
      "steps": [
        {
          "tool": "run_bash",
          "seq": 4,
          "ok": true,
          "args": {
            "command": "cat /inputs/frame.json; python - <<'PY'\nimport numpy as np\np=np.load('/inputs/prediction.npz');print([(k,p[k].shape) for k in p.files])\nPY"
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "{\n  \"schema\": \"predicted camera geometry\",\n  \"source_sha256\": \"c45bc4dba6ce5358f7ddbad334f80bfdeb7f08c9d626d9ce59e795e1b7b2fd6f\",\n  \"prediction_sha256\": \"e4a72c12a19669c1d6a26fe61b907be306a957d2e4d094436cceb6017e939581\",\n  \"image_size\": [\n    768,\n    512\n  ],\n  \"depth_input_size\": [\n    768.0,\n    512.0\n  ],\n  \"intrinsics\": [\n    [\n      712.4196166992188,\n      0.0,\n      383.5\n    ],\n    [\n      0.0,\n      712.4196166992188,\n      255.5\n    ],\n    [\n      0.0,\n      0.0,\n      1.0\n    ]\n  ],\n  \"lift_policy\": \"center-pixel depth sampling\",\n  \"units\": \"prediction_units_not_assumed_meters\"\n}\n[('depth', (512, 768)), ('mask', (512, 768)), ('K', (3, 3)), ('intrinsics', (3, 3)), ('normalized_intrinsics', (3, 3)), ('depth_input_size', (2,)), ('rgb_sha256', ()), ('metadata', ())]\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 0.1007082317955792,
            "execution_ok": true
          },
          "note": "Check calibrated image dimensions and depth arrays before fitting the floor.",
          "commentary": "not logged",
          "points": {},
          "lines": {},
          "region": null,
          "images": []
        },
        {
          "tool": "write_file",
          "seq": 7,
          "ok": true,
          "args": {
            "path": "measure.py",
            "content": "import numpy as np\np=np.load('/inputs/prediction.npz');d=p['depth'];K=p['K'];ki=np.linalg.inv(K)\ndef xyz(x,y):return (ki@np.array([x,y,1.]))*d[int(y),int(x)]\n# exposed foreground floor, avoiding furniture feet\npts=np.array([xyz(x,y) for y in range(455,505,3) for x in range(70,740,3)])\nc=pts.mean(0);_,s,v=np.linalg.svd(pts-c,full_matrices=False);n=v[-1];n*= -1 if n[1]>0 else 1\nh=-n@c\nprint('normal',n,'offset',h,'residual',np.quantile(abs(pts@n+h),[.5,.9]))\nfor name,xy in [('seat',(330,250)),('table',(580,280))]:\n q=xyz(*xy);height=n@q+h;foot=q-height*n;pr=K@foot;pr=pr[:2]/pr[2];print(name,xy,'xyz',q,'height',height,'floor_pixel',pr,'floor actual',xyz(*pr),'axis', (q-xyz(*pr))/np.linalg.norm(q-xyz(*pr)))\nnp.savez('/work/fit.npz',n=n,h=h)\n"
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "wrote measure.py\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 0.09316655062139034,
            "execution_ok": true
          },
          "note": "Set up a floor-plane fit on exposed foreground pixels, away from furniture feet.",
          "commentary": "I’ll use the visible floor to estimate the upright direction, then compare the seat-cushion top and tabletop heights against that same floor level.",
          "points": {},
          "lines": {},
          "region": [
            70,
            455,
            739,
            504
          ],
          "images": [],
          "filename": "measure.py",
          "fileAction": "Created file",
          "fileBytes": 746
        },
        {
          "tool": "run_python",
          "seq": 10,
          "ok": true,
          "args": {
            "path": "measure.py"
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "normal [-0.01354875 -0.99526559 -0.09624358] offset 0.5962952181339133 residual [0.00030316 0.00055156]\nseat (330, 250) xyz [-0.14060992 -0.01445523  1.87239754] height 0.4323808503760077 floor_pixel [333.34368619 410.29533691] floor actual [-0.13426077  0.41436341  1.90703821] axis [-0.01475647 -0.99664452 -0.08051057]\ntable (580, 280) xyz [0.42021865 0.05239367 1.52352166] height 0.3918269789661846 floor_pixel [577.67612475 457.35969841] floor actual [0.42592464 0.44277853 1.5626899 ] axis [-0.01454178 -0.99489918 -0.09982059]\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 0.11974708596244454,
            "execution_ok": true
          },
          "note": "Fit the floor normal and project the seat and tabletop down to it. The two projected feet provide visible floor anchors.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333.34368619,
              410.29533691
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              577.67612475,
              457.35969841
            ]
          },
          "lines": {},
          "region": [
            70,
            455,
            739,
            504
          ],
          "images": [],
          "filename": "measure.py"
        },
        {
          "tool": "set_reference",
          "seq": 13,
          "ok": true,
          "args": {
            "id": "table_height",
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ]
          },
          "result": {
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ],
            "length": 0.39158860341095403,
            "locked": false,
            "segment_quality": {
              "sample_count": 45,
              "valid_sample_count": 45,
              "relative_line_residual": 3.739355182358343,
              "quality_is_advisory": true,
              "warnings": [
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 3.739355182358343
                }
              ],
              "profile": [
                {
                  "pixel": [
                    578,
                    457
                  ],
                  "depth": 1.5626282691955566,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.0454545454545,
                    452.97727272727275
                  ],
                  "depth": 1.585387945175171,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.0909090909091,
                    448.95454545454544
                  ],
                  "depth": 1.6092264652252197,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.1363636363636,
                    444.9318181818182
                  ],
                  "depth": 1.6337016820907593,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.1818181818181,
                    440.90909090909093
                  ],
                  "depth": 1.6588332653045654,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.2272727272727,
                    436.8863636363636
                  ],
                  "depth": 1.6847195625305176,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.2727272727273,
                    432.8636363636364
                  ],
                  "depth": 1.7116692066192627,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.3181818181819,
                    428.8409090909091
                  ],
                  "depth": 1.7391748428344727,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.3636363636364,
                    424.8181818181818
                  ],
                  "depth": 1.7674298286437988,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.4090909090909,
                    420.79545454545456
                  ],
                  "depth": 1.7969025373458862,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.4545454545455,
                    416.77272727272725
                  ],
                  "depth": 1.8273465633392334,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.5,
                    412.75
                  ],
                  "depth": 1.8585879802703857,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.5454545454545,
                    408.72727272727275
                  ],
                  "depth": 1.8910620212554932,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.5909090909091,
                    404.70454545454544
                  ],
                  "depth": 1.9247608184814453,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.6363636363636,
                    400.6818181818182
                  ],
                  "depth": 1.9597752094268799,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.6818181818181,
                    396.65909090909093
                  ],
                  "depth": 1.9961704015731812,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.7272727272727,
                    392.6363636363636
                  ],
                  "depth": 2.033989906311035,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.7727272727273,
                    388.6136363636364
                  ],
                  "depth": 2.0720109939575195,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.8181818181819,
                    384.5909090909091
                  ],
                  "depth": 2.112558126449585,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.8636363636364,
                    380.5681818181818
                  ],
                  "depth": 2.1550445556640625,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.9090909090909,
                    376.54545454545456
                  ],
                  "depth": 2.196958541870117,
                  "warnings": []
                },
                {
                  "pixel": [
                    578.9545454545455,
                    372.52272727272725
                  ],
                  "depth": 2.242438554763794,
                  "warnings": []
                },
                {
                  "pixel": [
                    579,
                    368.5
                  ],
                  "depth": 2.2911007404327393,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.0454545454545,
                    364.47727272727275
                  ],
                  "depth": 2.353015422821045,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.0909090909091,
                    360.4545454545455
                  ],
                  "depth": 2.4051215648651123,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.1363636363636,
                    356.4318181818182
                  ],
                  "depth": 2.4584479331970215,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.1818181818181,
                    352.40909090909093
                  ],
                  "depth": 2.5162885189056396,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.2272727272727,
                    348.3863636363636
                  ],
                  "depth": 2.5770232677459717,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.2727272727273,
                    344.3636363636364
                  ],
                  "depth": 2.6400558948516846,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.3181818181819,
                    340.3409090909091
                  ],
                  "depth": 2.70460844039917,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.3636363636364,
                    336.3181818181818
                  ],
                  "depth": 2.7725188732147217,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.4090909090909,
                    332.29545454545456
                  ],
                  "depth": 2.8430137634277344,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.4545454545455,
                    328.27272727272725
                  ],
                  "depth": 2.9195148944854736,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.5,
                    324.25
                  ],
                  "depth": 2.9656271934509277,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.5454545454545,
                    320.22727272727275
                  ],
                  "depth": 2.960864782333374,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.5909090909091,
                    316.2045454545455
                  ],
                  "depth": 2.9558591842651367,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.6363636363636,
                    312.1818181818182
                  ],
                  "depth": 2.9523630142211914,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.6818181818181,
                    308.1590909090909
                  ],
                  "depth": 2.9504103660583496,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.7272727272727,
                    304.1363636363636
                  ],
                  "depth": 2.9488484859466553,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.7727272727273,
                    300.1136363636364
                  ],
                  "depth": 2.947957754135132,
                  "warnings": [
                    "inverse_depth_nonplanarity",
                    "adjacent_depth_jump",
                    "possible_depth_layers"
                  ]
                },
                {
                  "pixel": [
                    579.8181818181819,
                    296.0909090909091
                  ],
                  "depth": 1.4688595533370972,
                  "warnings": [
                    "inverse_depth_nonplanarity",
                    "adjacent_depth_jump",
                    "possible_depth_layers"
                  ]
                },
                {
                  "pixel": [
                    579.8636363636364,
                    292.06818181818187
                  ],
                  "depth": 1.465410590171814,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.9090909090909,
                    288.04545454545456
                  ],
                  "depth": 1.464061975479126,
                  "warnings": []
                },
                {
                  "pixel": [
                    579.9545454545455,
                    284.02272727272725
                  ],
                  "depth": 1.4688305854797363,
                  "warnings": []
                },
                {
                  "pixel": [
                    580,
                    280
                  ],
                  "depth": 1.5235216617584229,
                  "warnings": []
                }
              ],
              "semantic_surface_check": "agent_and_human_review_required"
            },
            "lifted": {
              "R0": {
                "pixel": [
                  578,
                  457
                ],
                "xyz": [
                  0.42661823346009087,
                  0.4419721030447728,
                  1.5626282691955566
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 1.5626282691955566,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    578,
                    457
                  ],
                  "requested_pixel": [
                    578,
                    457
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.003649831602569247,
                  "inverse_plane_residual": 0.00008370891380775763,
                  "center_to_median_relative": 0,
                  "quantiles": {
                    "min": 1.5509421825408936,
                    "p10": 1.5511662483215332,
                    "median": 1.5626282691955566,
                    "p90": 1.573848557472229,
                    "max": 1.5740470886230469
                  },
                  "mad": 0.005703330039978027,
                  "std": 0.008034406276833068,
                  "patch_origin": [
                    576,
                    455
                  ],
                  "patch_bounds": [
                    576,
                    455,
                    581,
                    460
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      1.5740470886230469,
                      1.573994517326355,
                      1.5738822221755981,
                      1.5737980604171753,
                      1.573707938194275
                    ],
                    [
                      1.5683060884475708,
                      1.568291187286377,
                      1.5681884288787842,
                      1.5680900812149048,
                      1.5680296421051025
                    ],
                    [
                      1.5627048015594482,
                      1.5626899003982544,
                      1.5626282691955566,
                      1.562549352645874,
                      1.5624427795410156
                    ],
                    [
                      1.557023525238037,
                      1.5570037364959717,
                      1.5569249391555786,
                      1.556833267211914,
                      1.5567363500595093
                    ],
                    [
                      1.551297903060913,
                      1.5512319803237915,
                      1.5511224269866943,
                      1.5510144233703613,
                      1.5509421825408936
                    ]
                  ],
                  "horizontal_profile": [
                    1.5627048015594482,
                    1.5626899003982544,
                    1.5626282691955566,
                    1.562549352645874,
                    1.5624427795410156
                  ],
                  "vertical_profile": [
                    1.5738822221755981,
                    1.5681884288787842,
                    1.5626282691955566,
                    1.5569249391555786,
                    1.5511224269866943
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        579,
                        458
                      ],
                      "to": [
                        579,
                        459
                      ],
                      "depth_from": 1.556833267211914,
                      "depth_to": 1.5510144233703613,
                      "absolute_jump": 0.005818843841552734,
                      "relative_jump": 0.0037516374792365636
                    },
                    {
                      "from": [
                        578,
                        458
                      ],
                      "to": [
                        578,
                        459
                      ],
                      "depth_from": 1.5569249391555786,
                      "depth_to": 1.5511224269866943,
                      "absolute_jump": 0.005802512168884277,
                      "relative_jump": 0.0037408473167115466
                    },
                    {
                      "from": [
                        580,
                        458
                      ],
                      "to": [
                        580,
                        459
                      ],
                      "depth_from": 1.5567363500595093,
                      "depth_to": 1.5509421825408936,
                      "absolute_jump": 0.005794167518615723,
                      "relative_jump": 0.0037359016885614616
                    },
                    {
                      "from": [
                        577,
                        458
                      ],
                      "to": [
                        577,
                        459
                      ],
                      "depth_from": 1.5570037364959717,
                      "depth_to": 1.5512319803237915,
                      "absolute_jump": 0.005771756172180176,
                      "relative_jump": 0.0037207563055626446
                    },
                    {
                      "from": [
                        576,
                        458
                      ],
                      "to": [
                        576,
                        459
                      ],
                      "depth_from": 1.557023525238037,
                      "depth_to": 1.551297903060913,
                      "absolute_jump": 0.0057256221771240234,
                      "relative_jump": 0.003690859225572744
                    },
                    {
                      "from": [
                        579,
                        457
                      ],
                      "to": [
                        579,
                        458
                      ],
                      "depth_from": 1.562549352645874,
                      "depth_to": 1.556833267211914,
                      "absolute_jump": 0.005716085433959961,
                      "relative_jump": 0.0036716105406693466
                    },
                    {
                      "from": [
                        580,
                        457
                      ],
                      "to": [
                        580,
                        458
                      ],
                      "depth_from": 1.5624427795410156,
                      "depth_to": 1.5567363500595093,
                      "absolute_jump": 0.005706429481506348,
                      "relative_jump": 0.003665636433098134
                    },
                    {
                      "from": [
                        578,
                        457
                      ],
                      "to": [
                        578,
                        458
                      ],
                      "depth_from": 1.5626282691955566,
                      "depth_to": 1.5569249391555786,
                      "absolute_jump": 0.005703330039978027,
                      "relative_jump": 0.003663201671797558
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 1.5509421825408936,
                      "max": 1.5740470886230469,
                      "median": 1.5626282691955566,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              },
              "R1": {
                "pixel": [
                  580,
                  280
                ],
                "xyz": [
                  0.42021864575063206,
                  0.052393673388755654,
                  1.5235216617584229
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 1.5235216617584229,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    580,
                    280
                  ],
                  "requested_pixel": [
                    580,
                    280
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.010203715110145579,
                  "inverse_plane_residual": 0.0004477582115951973,
                  "center_to_median_relative": 0.00012106102673054077,
                  "quantiles": {
                    "min": 1.4950239658355713,
                    "p10": 1.4952728986740111,
                    "median": 1.5233372449874878,
                    "p90": 1.5544277667999267,
                    "max": 1.5545978546142578
                  },
                  "mad": 0.015543699264526367,
                  "std": 0.02099730450580272,
                  "patch_origin": [
                    578,
                    278
                  ],
                  "patch_bounds": [
                    578,
                    278,
                    583,
                    283
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      1.5544562339782715,
                      1.5545978546142578,
                      1.5545250177383423,
                      1.5543850660324097,
                      1.554216742515564
                    ],
                    [
                      1.538610816001892,
                      1.5389622449874878,
                      1.5389714241027832,
                      1.5388809442520142,
                      1.538597822189331
                    ],
                    [
                      1.5232030153274536,
                      1.5234599113464355,
                      1.5235216617584229,
                      1.5233372449874878,
                      1.5232452154159546
                    ],
                    [
                      1.5088841915130615,
                      1.508979082107544,
                      1.508887529373169,
                      1.5087463855743408,
                      1.5086286067962646
                    ],
                    [
                      1.4950239658355713,
                      1.4952536821365356,
                      1.4953292608261108,
                      1.4953017234802246,
                      1.4951993227005005
                    ]
                  ],
                  "horizontal_profile": [
                    1.5232030153274536,
                    1.5234599113464355,
                    1.5235216617584229,
                    1.5233372449874878,
                    1.5232452154159546
                  ],
                  "vertical_profile": [
                    1.5545250177383423,
                    1.5389714241027832,
                    1.5235216617584229,
                    1.508887529373169,
                    1.4953292608261108
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        578,
                        278
                      ],
                      "to": [
                        578,
                        279
                      ],
                      "depth_from": 1.5544562339782715,
                      "depth_to": 1.538610816001892,
                      "absolute_jump": 0.015845417976379395,
                      "relative_jump": 0.010298522414884615
                    },
                    {
                      "from": [
                        581,
                        279
                      ],
                      "to": [
                        581,
                        280
                      ],
                      "depth_from": 1.5388809442520142,
                      "depth_to": 1.5233372449874878,
                      "absolute_jump": 0.015543699264526367,
                      "relative_jump": 0.010203715110145579
                    },
                    {
                      "from": [
                        579,
                        279
                      ],
                      "to": [
                        579,
                        280
                      ],
                      "depth_from": 1.5389622449874878,
                      "depth_to": 1.5234599113464355,
                      "absolute_jump": 0.015502333641052246,
                      "relative_jump": 0.01017574110456984
                    },
                    {
                      "from": [
                        579,
                        278
                      ],
                      "to": [
                        579,
                        279
                      ],
                      "depth_from": 1.5545978546142578,
                      "depth_to": 1.5389622449874878,
                      "absolute_jump": 0.01563560962677002,
                      "relative_jump": 0.010159839643692586
                    },
                    {
                      "from": [
                        582,
                        278
                      ],
                      "to": [
                        582,
                        279
                      ],
                      "depth_from": 1.554216742515564,
                      "depth_to": 1.538597822189331,
                      "absolute_jump": 0.01561892032623291,
                      "relative_jump": 0.01015139895623155
                    },
                    {
                      "from": [
                        580,
                        279
                      ],
                      "to": [
                        580,
                        280
                      ],
                      "depth_from": 1.5389714241027832,
                      "depth_to": 1.5235216617584229,
                      "absolute_jump": 0.015449762344360352,
                      "relative_jump": 0.010140822235850916
                    },
                    {
                      "from": [
                        578,
                        279
                      ],
                      "to": [
                        578,
                        280
                      ],
                      "depth_from": 1.538610816001892,
                      "depth_to": 1.5232030153274536,
                      "absolute_jump": 0.015407800674438477,
                      "relative_jump": 0.010115395334302273
                    },
                    {
                      "from": [
                        580,
                        278
                      ],
                      "to": [
                        580,
                        279
                      ],
                      "depth_from": 1.5545250177383423,
                      "depth_to": 1.5389714241027832,
                      "absolute_jump": 0.015553593635559082,
                      "relative_jump": 0.01010648631414764
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 1.4950239658355713,
                      "max": 1.5545978546142578,
                      "median": 1.5233372449874878,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              }
            },
            "warnings": [],
            "constructible": true
          },
          "note": "Use the tabletop and its projected foot as the reference for current table height.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333.34368619,
              410.29533691
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              577.67612475,
              457.35969841
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "measure_points",
          "seq": 18,
          "ok": true,
          "args": {
            "points": [
              {
                "id": "seat_top",
                "pixel": [
                  330,
                  250
                ]
              },
              {
                "id": "seat_floor",
                "pixel": [
                  333,
                  410
                ]
              },
              {
                "id": "table_floor",
                "pixel": [
                  578,
                  457
                ]
              },
              {
                "id": "table_top",
                "pixel": [
                  580,
                  280
                ]
              }
            ]
          },
          "result": {
            "seat_top": {
              "pixel": [
                330,
                250
              ],
              "xyz": [
                -0.1406099244727606,
                -0.014455225880377258,
                1.872397541999817
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 1.872397541999817,
                "depth_source": "center_sample",
                "sample_pixel": [
                  330,
                  250
                ],
                "requested_pixel": [
                  330,
                  250
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.0074544740437093235,
                "inverse_plane_residual": 0.0015138096431897346,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 1.847957730293274,
                  "p10": 1.8538684606552125,
                  "median": 1.872397541999817,
                  "p90": 1.8979282140731812,
                  "max": 1.9014954566955566
                },
                "mad": 0.013957738876342773,
                "std": 0.01631455605642456,
                "patch_origin": [
                  328,
                  248
                ],
                "patch_bounds": [
                  328,
                  248,
                  333,
                  253
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    1.8953313827514648,
                    1.8970811367034912,
                    1.8984929323196411,
                    1.899879813194275,
                    1.9014954566955566
                  ],
                  [
                    1.880114197731018,
                    1.8823657035827637,
                    1.8842250108718872,
                    1.8863552808761597,
                    1.888289213180542
                  ],
                  [
                    1.8679687976837158,
                    1.8701211214065552,
                    1.872397541999817,
                    1.8746761083602905,
                    1.8769259452819824
                  ],
                  [
                    1.8575993776321411,
                    1.8600268363952637,
                    1.8621529340744019,
                    1.8645590543746948,
                    1.8670263290405273
                  ],
                  [
                    1.847957730293274,
                    1.8508079051971436,
                    1.8528763055801392,
                    1.8553566932678223,
                    1.857972264289856
                  ]
                ],
                "horizontal_profile": [
                  1.8679687976837158,
                  1.8701211214065552,
                  1.872397541999817,
                  1.8746761083602905,
                  1.8769259452819824
                ],
                "vertical_profile": [
                  1.8984929323196411,
                  1.8842250108718872,
                  1.872397541999817,
                  1.8621529340744019,
                  1.8528763055801392
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      328,
                      248
                    ],
                    "to": [
                      328,
                      249
                    ],
                    "depth_from": 1.8953313827514648,
                    "depth_to": 1.880114197731018,
                    "absolute_jump": 0.015217185020446777,
                    "relative_jump": 0.008093755708462477
                  },
                  {
                    "from": [
                      329,
                      248
                    ],
                    "to": [
                      329,
                      249
                    ],
                    "depth_from": 1.8970811367034912,
                    "depth_to": 1.8823657035827637,
                    "absolute_jump": 0.014715433120727539,
                    "relative_jump": 0.00781752084237362
                  },
                  {
                    "from": [
                      330,
                      248
                    ],
                    "to": [
                      330,
                      249
                    ],
                    "depth_from": 1.8984929323196411,
                    "depth_to": 1.8842250108718872,
                    "absolute_jump": 0.014267921447753906,
                    "relative_jump": 0.007572302334078303
                  },
                  {
                    "from": [
                      331,
                      248
                    ],
                    "to": [
                      331,
                      249
                    ],
                    "depth_from": 1.899879813194275,
                    "depth_to": 1.8863552808761597,
                    "absolute_jump": 0.013524532318115234,
                    "relative_jump": 0.007169663347740869
                  },
                  {
                    "from": [
                      332,
                      248
                    ],
                    "to": [
                      332,
                      249
                    ],
                    "depth_from": 1.9014954566955566,
                    "depth_to": 1.888289213180542,
                    "absolute_jump": 0.013206243515014648,
                    "relative_jump": 0.006993761031325651
                  },
                  {
                    "from": [
                      329,
                      249
                    ],
                    "to": [
                      329,
                      250
                    ],
                    "depth_from": 1.8823657035827637,
                    "depth_to": 1.8701211214065552,
                    "absolute_jump": 0.012244582176208496,
                    "relative_jump": 0.006547480821455619
                  },
                  {
                    "from": [
                      328,
                      249
                    ],
                    "to": [
                      328,
                      250
                    ],
                    "depth_from": 1.880114197731018,
                    "depth_to": 1.8679687976837158,
                    "absolute_jump": 0.012145400047302246,
                    "relative_jump": 0.006501928759389644
                  },
                  {
                    "from": [
                      330,
                      249
                    ],
                    "to": [
                      330,
                      250
                    ],
                    "depth_from": 1.8842250108718872,
                    "depth_to": 1.872397541999817,
                    "absolute_jump": 0.011827468872070312,
                    "relative_jump": 0.006316750907202093
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 1.847957730293274,
                    "max": 1.9014954566955566,
                    "median": 1.872397541999817,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "seat_floor": {
              "pixel": [
                333,
                410
              ],
              "xyz": [
                -0.13518076627822082,
                0.4135728394056458,
                1.9070382118225098
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 1.9070382118225098,
                "depth_source": "center_sample",
                "sample_pixel": [
                  333,
                  410
                ],
                "requested_pixel": [
                  333,
                  410
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.004424532592679459,
                "inverse_plane_residual": 0.00006249729145716288,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 1.8902273178100586,
                  "p10": 1.890538740158081,
                  "median": 1.9070382118225098,
                  "p90": 1.923739504814148,
                  "max": 1.923939824104309
                },
                "mad": 0.008437752723693848,
                "std": 0.01174676322297186,
                "patch_origin": [
                  331,
                  408
                ],
                "patch_bounds": [
                  331,
                  408,
                  336,
                  413
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    1.923939824104309,
                    1.9238009452819824,
                    1.9237674474716187,
                    1.923697590827942,
                    1.9235882759094238
                  ],
                  [
                    1.9154759645462036,
                    1.9153180122375488,
                    1.9152666330337524,
                    1.915173888206482,
                    1.9150598049163818
                  ],
                  [
                    1.9072751998901367,
                    1.9071272611618042,
                    1.9070382118225098,
                    1.9068745374679565,
                    1.906765341758728
                  ],
                  [
                    1.8990169763565063,
                    1.8988673686981201,
                    1.898760437965393,
                    1.8986003398895264,
                    1.8984946012496948
                  ],
                  [
                    1.8907710313796997,
                    1.8906028270721436,
                    1.890496015548706,
                    1.8903427124023438,
                    1.8902273178100586
                  ]
                ],
                "horizontal_profile": [
                  1.9072751998901367,
                  1.9071272611618042,
                  1.9070382118225098,
                  1.9068745374679565,
                  1.906765341758728
                ],
                "vertical_profile": [
                  1.9237674474716187,
                  1.9152666330337524,
                  1.9070382118225098,
                  1.898760437965393,
                  1.890496015548706
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      335,
                      408
                    ],
                    "to": [
                      335,
                      409
                    ],
                    "depth_from": 1.9235882759094238,
                    "depth_to": 1.9150598049163818,
                    "absolute_jump": 0.008528470993041992,
                    "relative_jump": 0.0044533705794187325
                  },
                  {
                    "from": [
                      334,
                      408
                    ],
                    "to": [
                      334,
                      409
                    ],
                    "depth_from": 1.923697590827942,
                    "depth_to": 1.915173888206482,
                    "absolute_jump": 0.008523702621459961,
                    "relative_jump": 0.004450615515357835
                  },
                  {
                    "from": [
                      333,
                      408
                    ],
                    "to": [
                      333,
                      409
                    ],
                    "depth_from": 1.9237674474716187,
                    "depth_to": 1.9152666330337524,
                    "absolute_jump": 0.008500814437866211,
                    "relative_jump": 0.004438449608658954
                  },
                  {
                    "from": [
                      332,
                      408
                    ],
                    "to": [
                      332,
                      409
                    ],
                    "depth_from": 1.9238009452819824,
                    "depth_to": 1.9153180122375488,
                    "absolute_jump": 0.008482933044433594,
                    "relative_jump": 0.00442899455350681
                  },
                  {
                    "from": [
                      331,
                      408
                    ],
                    "to": [
                      331,
                      409
                    ],
                    "depth_from": 1.923939824104309,
                    "depth_to": 1.9154759645462036,
                    "absolute_jump": 0.008463859558105469,
                    "relative_jump": 0.0044186717634489584
                  },
                  {
                    "from": [
                      335,
                      411
                    ],
                    "to": [
                      335,
                      412
                    ],
                    "depth_from": 1.8984946012496948,
                    "depth_to": 1.8902273178100586,
                    "absolute_jump": 0.00826728343963623,
                    "relative_jump": 0.004373698000097879
                  },
                  {
                    "from": [
                      333,
                      411
                    ],
                    "to": [
                      333,
                      412
                    ],
                    "depth_from": 1.898760437965393,
                    "depth_to": 1.890496015548706,
                    "absolute_jump": 0.008264422416687012,
                    "relative_jump": 0.004371562991254604
                  },
                  {
                    "from": [
                      332,
                      411
                    ],
                    "to": [
                      332,
                      412
                    ],
                    "depth_from": 1.8988673686981201,
                    "depth_to": 1.8906028270721436,
                    "absolute_jump": 0.008264541625976562,
                    "relative_jump": 0.004371379068958303
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 1.8902273178100586,
                    "max": 1.923939824104309,
                    "median": 1.9070382118225098,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "table_floor": {
              "pixel": [
                578,
                457
              ],
              "xyz": [
                0.42661823346009087,
                0.4419721030447728,
                1.5626282691955566
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 1.5626282691955566,
                "depth_source": "center_sample",
                "sample_pixel": [
                  578,
                  457
                ],
                "requested_pixel": [
                  578,
                  457
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.003649831602569247,
                "inverse_plane_residual": 0.00008370891380775763,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 1.5509421825408936,
                  "p10": 1.5511662483215332,
                  "median": 1.5626282691955566,
                  "p90": 1.573848557472229,
                  "max": 1.5740470886230469
                },
                "mad": 0.005703330039978027,
                "std": 0.008034406276833068,
                "patch_origin": [
                  576,
                  455
                ],
                "patch_bounds": [
                  576,
                  455,
                  581,
                  460
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    1.5740470886230469,
                    1.573994517326355,
                    1.5738822221755981,
                    1.5737980604171753,
                    1.573707938194275
                  ],
                  [
                    1.5683060884475708,
                    1.568291187286377,
                    1.5681884288787842,
                    1.5680900812149048,
                    1.5680296421051025
                  ],
                  [
                    1.5627048015594482,
                    1.5626899003982544,
                    1.5626282691955566,
                    1.562549352645874,
                    1.5624427795410156
                  ],
                  [
                    1.557023525238037,
                    1.5570037364959717,
                    1.5569249391555786,
                    1.556833267211914,
                    1.5567363500595093
                  ],
                  [
                    1.551297903060913,
                    1.5512319803237915,
                    1.5511224269866943,
                    1.5510144233703613,
                    1.5509421825408936
                  ]
                ],
                "horizontal_profile": [
                  1.5627048015594482,
                  1.5626899003982544,
                  1.5626282691955566,
                  1.562549352645874,
                  1.5624427795410156
                ],
                "vertical_profile": [
                  1.5738822221755981,
                  1.5681884288787842,
                  1.5626282691955566,
                  1.5569249391555786,
                  1.5511224269866943
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      579,
                      458
                    ],
                    "to": [
                      579,
                      459
                    ],
                    "depth_from": 1.556833267211914,
                    "depth_to": 1.5510144233703613,
                    "absolute_jump": 0.005818843841552734,
                    "relative_jump": 0.0037516374792365636
                  },
                  {
                    "from": [
                      578,
                      458
                    ],
                    "to": [
                      578,
                      459
                    ],
                    "depth_from": 1.5569249391555786,
                    "depth_to": 1.5511224269866943,
                    "absolute_jump": 0.005802512168884277,
                    "relative_jump": 0.0037408473167115466
                  },
                  {
                    "from": [
                      580,
                      458
                    ],
                    "to": [
                      580,
                      459
                    ],
                    "depth_from": 1.5567363500595093,
                    "depth_to": 1.5509421825408936,
                    "absolute_jump": 0.005794167518615723,
                    "relative_jump": 0.0037359016885614616
                  },
                  {
                    "from": [
                      577,
                      458
                    ],
                    "to": [
                      577,
                      459
                    ],
                    "depth_from": 1.5570037364959717,
                    "depth_to": 1.5512319803237915,
                    "absolute_jump": 0.005771756172180176,
                    "relative_jump": 0.0037207563055626446
                  },
                  {
                    "from": [
                      576,
                      458
                    ],
                    "to": [
                      576,
                      459
                    ],
                    "depth_from": 1.557023525238037,
                    "depth_to": 1.551297903060913,
                    "absolute_jump": 0.0057256221771240234,
                    "relative_jump": 0.003690859225572744
                  },
                  {
                    "from": [
                      579,
                      457
                    ],
                    "to": [
                      579,
                      458
                    ],
                    "depth_from": 1.562549352645874,
                    "depth_to": 1.556833267211914,
                    "absolute_jump": 0.005716085433959961,
                    "relative_jump": 0.0036716105406693466
                  },
                  {
                    "from": [
                      580,
                      457
                    ],
                    "to": [
                      580,
                      458
                    ],
                    "depth_from": 1.5624427795410156,
                    "depth_to": 1.5567363500595093,
                    "absolute_jump": 0.005706429481506348,
                    "relative_jump": 0.003665636433098134
                  },
                  {
                    "from": [
                      578,
                      457
                    ],
                    "to": [
                      578,
                      458
                    ],
                    "depth_from": 1.5626282691955566,
                    "depth_to": 1.5569249391555786,
                    "absolute_jump": 0.005703330039978027,
                    "relative_jump": 0.003663201671797558
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 1.5509421825408936,
                    "max": 1.5740470886230469,
                    "median": 1.5626282691955566,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "table_top": {
              "pixel": [
                580,
                280
              ],
              "xyz": [
                0.42021864575063206,
                0.052393673388755654,
                1.5235216617584229
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 1.5235216617584229,
                "depth_source": "center_sample",
                "sample_pixel": [
                  580,
                  280
                ],
                "requested_pixel": [
                  580,
                  280
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.010203715110145579,
                "inverse_plane_residual": 0.0004477582115951973,
                "center_to_median_relative": 0.00012106102673054077,
                "quantiles": {
                  "min": 1.4950239658355713,
                  "p10": 1.4952728986740111,
                  "median": 1.5233372449874878,
                  "p90": 1.5544277667999267,
                  "max": 1.5545978546142578
                },
                "mad": 0.015543699264526367,
                "std": 0.02099730450580272,
                "patch_origin": [
                  578,
                  278
                ],
                "patch_bounds": [
                  578,
                  278,
                  583,
                  283
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    1.5544562339782715,
                    1.5545978546142578,
                    1.5545250177383423,
                    1.5543850660324097,
                    1.554216742515564
                  ],
                  [
                    1.538610816001892,
                    1.5389622449874878,
                    1.5389714241027832,
                    1.5388809442520142,
                    1.538597822189331
                  ],
                  [
                    1.5232030153274536,
                    1.5234599113464355,
                    1.5235216617584229,
                    1.5233372449874878,
                    1.5232452154159546
                  ],
                  [
                    1.5088841915130615,
                    1.508979082107544,
                    1.508887529373169,
                    1.5087463855743408,
                    1.5086286067962646
                  ],
                  [
                    1.4950239658355713,
                    1.4952536821365356,
                    1.4953292608261108,
                    1.4953017234802246,
                    1.4951993227005005
                  ]
                ],
                "horizontal_profile": [
                  1.5232030153274536,
                  1.5234599113464355,
                  1.5235216617584229,
                  1.5233372449874878,
                  1.5232452154159546
                ],
                "vertical_profile": [
                  1.5545250177383423,
                  1.5389714241027832,
                  1.5235216617584229,
                  1.508887529373169,
                  1.4953292608261108
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      578,
                      278
                    ],
                    "to": [
                      578,
                      279
                    ],
                    "depth_from": 1.5544562339782715,
                    "depth_to": 1.538610816001892,
                    "absolute_jump": 0.015845417976379395,
                    "relative_jump": 0.010298522414884615
                  },
                  {
                    "from": [
                      581,
                      279
                    ],
                    "to": [
                      581,
                      280
                    ],
                    "depth_from": 1.5388809442520142,
                    "depth_to": 1.5233372449874878,
                    "absolute_jump": 0.015543699264526367,
                    "relative_jump": 0.010203715110145579
                  },
                  {
                    "from": [
                      579,
                      279
                    ],
                    "to": [
                      579,
                      280
                    ],
                    "depth_from": 1.5389622449874878,
                    "depth_to": 1.5234599113464355,
                    "absolute_jump": 0.015502333641052246,
                    "relative_jump": 0.01017574110456984
                  },
                  {
                    "from": [
                      579,
                      278
                    ],
                    "to": [
                      579,
                      279
                    ],
                    "depth_from": 1.5545978546142578,
                    "depth_to": 1.5389622449874878,
                    "absolute_jump": 0.01563560962677002,
                    "relative_jump": 0.010159839643692586
                  },
                  {
                    "from": [
                      582,
                      278
                    ],
                    "to": [
                      582,
                      279
                    ],
                    "depth_from": 1.554216742515564,
                    "depth_to": 1.538597822189331,
                    "absolute_jump": 0.01561892032623291,
                    "relative_jump": 0.01015139895623155
                  },
                  {
                    "from": [
                      580,
                      279
                    ],
                    "to": [
                      580,
                      280
                    ],
                    "depth_from": 1.5389714241027832,
                    "depth_to": 1.5235216617584229,
                    "absolute_jump": 0.015449762344360352,
                    "relative_jump": 0.010140822235850916
                  },
                  {
                    "from": [
                      578,
                      279
                    ],
                    "to": [
                      578,
                      280
                    ],
                    "depth_from": 1.538610816001892,
                    "depth_to": 1.5232030153274536,
                    "absolute_jump": 0.015407800674438477,
                    "relative_jump": 0.010115395334302273
                  },
                  {
                    "from": [
                      580,
                      278
                    ],
                    "to": [
                      580,
                      279
                    ],
                    "depth_from": 1.5545250177383423,
                    "depth_to": 1.5389714241027832,
                    "absolute_jump": 0.015553593635559082,
                    "relative_jump": 0.01010648631414764
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 1.4950239658355713,
                    "max": 1.5545978546142578,
                    "median": 1.5233372449874878,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            }
          },
          "note": "Sample both heights at their top and floor contacts so they share a floor-relative baseline.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333,
              410
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              578,
              457
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "measure_relation",
          "seq": 21,
          "ok": true,
          "args": {
            "id": "seat_height",
            "start": "seat_floor",
            "end": "seat_top",
            "axis_start": "table_floor",
            "axis_end": "table_top"
          },
          "result": {
            "vector": [
              -0.00542915819453979,
              -0.42802806528602305,
              -0.03464066982269287
            ],
            "distance": 0.4294618451468793,
            "signed_projection": 0.4293790051814836,
            "stored_scalar": 0.4293790051814836
          },
          "note": "Project the seat height onto the table-height axis for a like-for-like comparison.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333,
              410
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              578,
              457
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "measurement": [
              [
                333,
                410
              ],
              [
                330,
                250
              ]
            ],
            "projection axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "calculate",
          "seq": 24,
          "ok": true,
          "args": {
            "id": "raise_ratio",
            "expression": "(1.5*seat_height-table_height)/table_height"
          },
          "result": {
            "id": "raise_ratio",
            "value": 0.6447580500607812
          },
          "note": "Subtract the current table height from 1.5 times the projected seat height, then divide by the reference length.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333,
              410
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              578,
              457
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "measurement": [
              [
                333,
                410
              ],
              [
                330,
                250
              ]
            ],
            "projection axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ]
          },
          "region": null,
          "images": [],
          "variables": {
            "table_height": 0.39158860341095403,
            "seat_height": 0.4293790051814836
          }
        },
        {
          "tool": "preview_edit",
          "seq": 27,
          "ok": true,
          "args": {
            "id": "raise_tabletop",
            "kind": "move",
            "mode": "ruler",
            "object_id": "coffee_table_top",
            "reference_id": "table_height",
            "A": [
              578,
              457
            ],
            "B": [
              580,
              280
            ],
            "P": [
              580,
              280
            ],
            "M": [
              618,
              277
            ],
            "length_ratio": "raise_ratio",
            "anchor_fraction": 0,
            "description": "Raise tabletop by 1.5 times measured seat height minus current tabletop height.",
            "edit_prompt": "Raise the coffee tabletop vertically, keeping it level and preserving its size and finish. Extend its supporting legs to keep the feet on the floor. Carry the laptop, mug, and stationery with the tabletop without changing their arrangement. Leave the armchair and the rest of the room unchanged."
          },
          "result": {
            "id": "raise_tabletop",
            "object_id": "coffee_table_top",
            "kind": "move",
            "mode": "ruler",
            "description": "Raise tabletop by 1.5 times measured seat height minus current tabletop height.",
            "ruler": {
              "controls": {
                "A": [
                  578,
                  457
                ],
                "B": [
                  580,
                  280
                ],
                "P": [
                  580,
                  280
                ],
                "R0": [
                  578,
                  457
                ],
                "R1": [
                  580,
                  280
                ]
              },
              "anchor_fraction": 0,
              "target_length_ratio_d": 0.6447580500607812,
              "reference_length": 0.39158860341095403,
              "length": 0.2524799043612713,
              "direction": [
                -0.016342630132018268,
                -0.994866618340199,
                -0.09986656173467139
              ],
              "endpoints": [
                [
                  0.42021864575063206,
                  0.052393673388755654,
                  1.5235216617584229
                ],
                [
                  0.41609246005788847,
                  -0.19879015526199917,
                  1.498307361802764
                ]
              ],
              "midpoint": [
                0.41815555290426026,
                -0.07319824093662175,
                1.5109145117805935
              ],
              "target_pixels": [
                [
                  580,
                  280
                ],
                [
                  581.3448737975954,
                  160.9786689128111
                ]
              ],
              "lifted": {
                "R0": {
                  "pixel": [
                    578,
                    457
                  ],
                  "xyz": [
                    0.42661823346009087,
                    0.4419721030447728,
                    1.5626282691955566
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.5626282691955566,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      578,
                      457
                    ],
                    "requested_pixel": [
                      578,
                      457
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.003649831602569247,
                    "inverse_plane_residual": 0.00008370891380775763,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 1.5509421825408936,
                      "p10": 1.5511662483215332,
                      "median": 1.5626282691955566,
                      "p90": 1.573848557472229,
                      "max": 1.5740470886230469
                    },
                    "mad": 0.005703330039978027,
                    "std": 0.008034406276833068,
                    "patch_origin": [
                      576,
                      455
                    ],
                    "patch_bounds": [
                      576,
                      455,
                      581,
                      460
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.5740470886230469,
                        1.573994517326355,
                        1.5738822221755981,
                        1.5737980604171753,
                        1.573707938194275
                      ],
                      [
                        1.5683060884475708,
                        1.568291187286377,
                        1.5681884288787842,
                        1.5680900812149048,
                        1.5680296421051025
                      ],
                      [
                        1.5627048015594482,
                        1.5626899003982544,
                        1.5626282691955566,
                        1.562549352645874,
                        1.5624427795410156
                      ],
                      [
                        1.557023525238037,
                        1.5570037364959717,
                        1.5569249391555786,
                        1.556833267211914,
                        1.5567363500595093
                      ],
                      [
                        1.551297903060913,
                        1.5512319803237915,
                        1.5511224269866943,
                        1.5510144233703613,
                        1.5509421825408936
                      ]
                    ],
                    "horizontal_profile": [
                      1.5627048015594482,
                      1.5626899003982544,
                      1.5626282691955566,
                      1.562549352645874,
                      1.5624427795410156
                    ],
                    "vertical_profile": [
                      1.5738822221755981,
                      1.5681884288787842,
                      1.5626282691955566,
                      1.5569249391555786,
                      1.5511224269866943
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          579,
                          458
                        ],
                        "to": [
                          579,
                          459
                        ],
                        "depth_from": 1.556833267211914,
                        "depth_to": 1.5510144233703613,
                        "absolute_jump": 0.005818843841552734,
                        "relative_jump": 0.0037516374792365636
                      },
                      {
                        "from": [
                          578,
                          458
                        ],
                        "to": [
                          578,
                          459
                        ],
                        "depth_from": 1.5569249391555786,
                        "depth_to": 1.5511224269866943,
                        "absolute_jump": 0.005802512168884277,
                        "relative_jump": 0.0037408473167115466
                      },
                      {
                        "from": [
                          580,
                          458
                        ],
                        "to": [
                          580,
                          459
                        ],
                        "depth_from": 1.5567363500595093,
                        "depth_to": 1.5509421825408936,
                        "absolute_jump": 0.005794167518615723,
                        "relative_jump": 0.0037359016885614616
                      },
                      {
                        "from": [
                          577,
                          458
                        ],
                        "to": [
                          577,
                          459
                        ],
                        "depth_from": 1.5570037364959717,
                        "depth_to": 1.5512319803237915,
                        "absolute_jump": 0.005771756172180176,
                        "relative_jump": 0.0037207563055626446
                      },
                      {
                        "from": [
                          576,
                          458
                        ],
                        "to": [
                          576,
                          459
                        ],
                        "depth_from": 1.557023525238037,
                        "depth_to": 1.551297903060913,
                        "absolute_jump": 0.0057256221771240234,
                        "relative_jump": 0.003690859225572744
                      },
                      {
                        "from": [
                          579,
                          457
                        ],
                        "to": [
                          579,
                          458
                        ],
                        "depth_from": 1.562549352645874,
                        "depth_to": 1.556833267211914,
                        "absolute_jump": 0.005716085433959961,
                        "relative_jump": 0.0036716105406693466
                      },
                      {
                        "from": [
                          580,
                          457
                        ],
                        "to": [
                          580,
                          458
                        ],
                        "depth_from": 1.5624427795410156,
                        "depth_to": 1.5567363500595093,
                        "absolute_jump": 0.005706429481506348,
                        "relative_jump": 0.003665636433098134
                      },
                      {
                        "from": [
                          578,
                          457
                        ],
                        "to": [
                          578,
                          458
                        ],
                        "depth_from": 1.5626282691955566,
                        "depth_to": 1.5569249391555786,
                        "absolute_jump": 0.005703330039978027,
                        "relative_jump": 0.003663201671797558
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.5509421825408936,
                        "max": 1.5740470886230469,
                        "median": 1.5626282691955566,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "R1": {
                  "pixel": [
                    580,
                    280
                  ],
                  "xyz": [
                    0.42021864575063206,
                    0.052393673388755654,
                    1.5235216617584229
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.5235216617584229,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      580,
                      280
                    ],
                    "requested_pixel": [
                      580,
                      280
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.010203715110145579,
                    "inverse_plane_residual": 0.0004477582115951973,
                    "center_to_median_relative": 0.00012106102673054077,
                    "quantiles": {
                      "min": 1.4950239658355713,
                      "p10": 1.4952728986740111,
                      "median": 1.5233372449874878,
                      "p90": 1.5544277667999267,
                      "max": 1.5545978546142578
                    },
                    "mad": 0.015543699264526367,
                    "std": 0.02099730450580272,
                    "patch_origin": [
                      578,
                      278
                    ],
                    "patch_bounds": [
                      578,
                      278,
                      583,
                      283
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.5544562339782715,
                        1.5545978546142578,
                        1.5545250177383423,
                        1.5543850660324097,
                        1.554216742515564
                      ],
                      [
                        1.538610816001892,
                        1.5389622449874878,
                        1.5389714241027832,
                        1.5388809442520142,
                        1.538597822189331
                      ],
                      [
                        1.5232030153274536,
                        1.5234599113464355,
                        1.5235216617584229,
                        1.5233372449874878,
                        1.5232452154159546
                      ],
                      [
                        1.5088841915130615,
                        1.508979082107544,
                        1.508887529373169,
                        1.5087463855743408,
                        1.5086286067962646
                      ],
                      [
                        1.4950239658355713,
                        1.4952536821365356,
                        1.4953292608261108,
                        1.4953017234802246,
                        1.4951993227005005
                      ]
                    ],
                    "horizontal_profile": [
                      1.5232030153274536,
                      1.5234599113464355,
                      1.5235216617584229,
                      1.5233372449874878,
                      1.5232452154159546
                    ],
                    "vertical_profile": [
                      1.5545250177383423,
                      1.5389714241027832,
                      1.5235216617584229,
                      1.508887529373169,
                      1.4953292608261108
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          578,
                          278
                        ],
                        "to": [
                          578,
                          279
                        ],
                        "depth_from": 1.5544562339782715,
                        "depth_to": 1.538610816001892,
                        "absolute_jump": 0.015845417976379395,
                        "relative_jump": 0.010298522414884615
                      },
                      {
                        "from": [
                          581,
                          279
                        ],
                        "to": [
                          581,
                          280
                        ],
                        "depth_from": 1.5388809442520142,
                        "depth_to": 1.5233372449874878,
                        "absolute_jump": 0.015543699264526367,
                        "relative_jump": 0.010203715110145579
                      },
                      {
                        "from": [
                          579,
                          279
                        ],
                        "to": [
                          579,
                          280
                        ],
                        "depth_from": 1.5389622449874878,
                        "depth_to": 1.5234599113464355,
                        "absolute_jump": 0.015502333641052246,
                        "relative_jump": 0.01017574110456984
                      },
                      {
                        "from": [
                          579,
                          278
                        ],
                        "to": [
                          579,
                          279
                        ],
                        "depth_from": 1.5545978546142578,
                        "depth_to": 1.5389622449874878,
                        "absolute_jump": 0.01563560962677002,
                        "relative_jump": 0.010159839643692586
                      },
                      {
                        "from": [
                          582,
                          278
                        ],
                        "to": [
                          582,
                          279
                        ],
                        "depth_from": 1.554216742515564,
                        "depth_to": 1.538597822189331,
                        "absolute_jump": 0.01561892032623291,
                        "relative_jump": 0.01015139895623155
                      },
                      {
                        "from": [
                          580,
                          279
                        ],
                        "to": [
                          580,
                          280
                        ],
                        "depth_from": 1.5389714241027832,
                        "depth_to": 1.5235216617584229,
                        "absolute_jump": 0.015449762344360352,
                        "relative_jump": 0.010140822235850916
                      },
                      {
                        "from": [
                          578,
                          279
                        ],
                        "to": [
                          578,
                          280
                        ],
                        "depth_from": 1.538610816001892,
                        "depth_to": 1.5232030153274536,
                        "absolute_jump": 0.015407800674438477,
                        "relative_jump": 0.010115395334302273
                      },
                      {
                        "from": [
                          580,
                          278
                        ],
                        "to": [
                          580,
                          279
                        ],
                        "depth_from": 1.5545250177383423,
                        "depth_to": 1.5389714241027832,
                        "absolute_jump": 0.015553593635559082,
                        "relative_jump": 0.01010648631414764
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.4950239658355713,
                        "max": 1.5545978546142578,
                        "median": 1.5233372449874878,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "A": {
                  "pixel": [
                    578,
                    457
                  ],
                  "xyz": [
                    0.42661823346009087,
                    0.4419721030447728,
                    1.5626282691955566
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.5626282691955566,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      578,
                      457
                    ],
                    "requested_pixel": [
                      578,
                      457
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.003649831602569247,
                    "inverse_plane_residual": 0.00008370891380775763,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 1.5509421825408936,
                      "p10": 1.5511662483215332,
                      "median": 1.5626282691955566,
                      "p90": 1.573848557472229,
                      "max": 1.5740470886230469
                    },
                    "mad": 0.005703330039978027,
                    "std": 0.008034406276833068,
                    "patch_origin": [
                      576,
                      455
                    ],
                    "patch_bounds": [
                      576,
                      455,
                      581,
                      460
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.5740470886230469,
                        1.573994517326355,
                        1.5738822221755981,
                        1.5737980604171753,
                        1.573707938194275
                      ],
                      [
                        1.5683060884475708,
                        1.568291187286377,
                        1.5681884288787842,
                        1.5680900812149048,
                        1.5680296421051025
                      ],
                      [
                        1.5627048015594482,
                        1.5626899003982544,
                        1.5626282691955566,
                        1.562549352645874,
                        1.5624427795410156
                      ],
                      [
                        1.557023525238037,
                        1.5570037364959717,
                        1.5569249391555786,
                        1.556833267211914,
                        1.5567363500595093
                      ],
                      [
                        1.551297903060913,
                        1.5512319803237915,
                        1.5511224269866943,
                        1.5510144233703613,
                        1.5509421825408936
                      ]
                    ],
                    "horizontal_profile": [
                      1.5627048015594482,
                      1.5626899003982544,
                      1.5626282691955566,
                      1.562549352645874,
                      1.5624427795410156
                    ],
                    "vertical_profile": [
                      1.5738822221755981,
                      1.5681884288787842,
                      1.5626282691955566,
                      1.5569249391555786,
                      1.5511224269866943
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          579,
                          458
                        ],
                        "to": [
                          579,
                          459
                        ],
                        "depth_from": 1.556833267211914,
                        "depth_to": 1.5510144233703613,
                        "absolute_jump": 0.005818843841552734,
                        "relative_jump": 0.0037516374792365636
                      },
                      {
                        "from": [
                          578,
                          458
                        ],
                        "to": [
                          578,
                          459
                        ],
                        "depth_from": 1.5569249391555786,
                        "depth_to": 1.5511224269866943,
                        "absolute_jump": 0.005802512168884277,
                        "relative_jump": 0.0037408473167115466
                      },
                      {
                        "from": [
                          580,
                          458
                        ],
                        "to": [
                          580,
                          459
                        ],
                        "depth_from": 1.5567363500595093,
                        "depth_to": 1.5509421825408936,
                        "absolute_jump": 0.005794167518615723,
                        "relative_jump": 0.0037359016885614616
                      },
                      {
                        "from": [
                          577,
                          458
                        ],
                        "to": [
                          577,
                          459
                        ],
                        "depth_from": 1.5570037364959717,
                        "depth_to": 1.5512319803237915,
                        "absolute_jump": 0.005771756172180176,
                        "relative_jump": 0.0037207563055626446
                      },
                      {
                        "from": [
                          576,
                          458
                        ],
                        "to": [
                          576,
                          459
                        ],
                        "depth_from": 1.557023525238037,
                        "depth_to": 1.551297903060913,
                        "absolute_jump": 0.0057256221771240234,
                        "relative_jump": 0.003690859225572744
                      },
                      {
                        "from": [
                          579,
                          457
                        ],
                        "to": [
                          579,
                          458
                        ],
                        "depth_from": 1.562549352645874,
                        "depth_to": 1.556833267211914,
                        "absolute_jump": 0.005716085433959961,
                        "relative_jump": 0.0036716105406693466
                      },
                      {
                        "from": [
                          580,
                          457
                        ],
                        "to": [
                          580,
                          458
                        ],
                        "depth_from": 1.5624427795410156,
                        "depth_to": 1.5567363500595093,
                        "absolute_jump": 0.005706429481506348,
                        "relative_jump": 0.003665636433098134
                      },
                      {
                        "from": [
                          578,
                          457
                        ],
                        "to": [
                          578,
                          458
                        ],
                        "depth_from": 1.5626282691955566,
                        "depth_to": 1.5569249391555786,
                        "absolute_jump": 0.005703330039978027,
                        "relative_jump": 0.003663201671797558
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.5509421825408936,
                        "max": 1.5740470886230469,
                        "median": 1.5626282691955566,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "B": {
                  "pixel": [
                    580,
                    280
                  ],
                  "xyz": [
                    0.42021864575063206,
                    0.052393673388755654,
                    1.5235216617584229
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.5235216617584229,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      580,
                      280
                    ],
                    "requested_pixel": [
                      580,
                      280
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.010203715110145579,
                    "inverse_plane_residual": 0.0004477582115951973,
                    "center_to_median_relative": 0.00012106102673054077,
                    "quantiles": {
                      "min": 1.4950239658355713,
                      "p10": 1.4952728986740111,
                      "median": 1.5233372449874878,
                      "p90": 1.5544277667999267,
                      "max": 1.5545978546142578
                    },
                    "mad": 0.015543699264526367,
                    "std": 0.02099730450580272,
                    "patch_origin": [
                      578,
                      278
                    ],
                    "patch_bounds": [
                      578,
                      278,
                      583,
                      283
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.5544562339782715,
                        1.5545978546142578,
                        1.5545250177383423,
                        1.5543850660324097,
                        1.554216742515564
                      ],
                      [
                        1.538610816001892,
                        1.5389622449874878,
                        1.5389714241027832,
                        1.5388809442520142,
                        1.538597822189331
                      ],
                      [
                        1.5232030153274536,
                        1.5234599113464355,
                        1.5235216617584229,
                        1.5233372449874878,
                        1.5232452154159546
                      ],
                      [
                        1.5088841915130615,
                        1.508979082107544,
                        1.508887529373169,
                        1.5087463855743408,
                        1.5086286067962646
                      ],
                      [
                        1.4950239658355713,
                        1.4952536821365356,
                        1.4953292608261108,
                        1.4953017234802246,
                        1.4951993227005005
                      ]
                    ],
                    "horizontal_profile": [
                      1.5232030153274536,
                      1.5234599113464355,
                      1.5235216617584229,
                      1.5233372449874878,
                      1.5232452154159546
                    ],
                    "vertical_profile": [
                      1.5545250177383423,
                      1.5389714241027832,
                      1.5235216617584229,
                      1.508887529373169,
                      1.4953292608261108
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          578,
                          278
                        ],
                        "to": [
                          578,
                          279
                        ],
                        "depth_from": 1.5544562339782715,
                        "depth_to": 1.538610816001892,
                        "absolute_jump": 0.015845417976379395,
                        "relative_jump": 0.010298522414884615
                      },
                      {
                        "from": [
                          581,
                          279
                        ],
                        "to": [
                          581,
                          280
                        ],
                        "depth_from": 1.5388809442520142,
                        "depth_to": 1.5233372449874878,
                        "absolute_jump": 0.015543699264526367,
                        "relative_jump": 0.010203715110145579
                      },
                      {
                        "from": [
                          579,
                          279
                        ],
                        "to": [
                          579,
                          280
                        ],
                        "depth_from": 1.5389622449874878,
                        "depth_to": 1.5234599113464355,
                        "absolute_jump": 0.015502333641052246,
                        "relative_jump": 0.01017574110456984
                      },
                      {
                        "from": [
                          579,
                          278
                        ],
                        "to": [
                          579,
                          279
                        ],
                        "depth_from": 1.5545978546142578,
                        "depth_to": 1.5389622449874878,
                        "absolute_jump": 0.01563560962677002,
                        "relative_jump": 0.010159839643692586
                      },
                      {
                        "from": [
                          582,
                          278
                        ],
                        "to": [
                          582,
                          279
                        ],
                        "depth_from": 1.554216742515564,
                        "depth_to": 1.538597822189331,
                        "absolute_jump": 0.01561892032623291,
                        "relative_jump": 0.01015139895623155
                      },
                      {
                        "from": [
                          580,
                          279
                        ],
                        "to": [
                          580,
                          280
                        ],
                        "depth_from": 1.5389714241027832,
                        "depth_to": 1.5235216617584229,
                        "absolute_jump": 0.015449762344360352,
                        "relative_jump": 0.010140822235850916
                      },
                      {
                        "from": [
                          578,
                          279
                        ],
                        "to": [
                          578,
                          280
                        ],
                        "depth_from": 1.538610816001892,
                        "depth_to": 1.5232030153274536,
                        "absolute_jump": 0.015407800674438477,
                        "relative_jump": 0.010115395334302273
                      },
                      {
                        "from": [
                          580,
                          278
                        ],
                        "to": [
                          580,
                          279
                        ],
                        "depth_from": 1.5545250177383423,
                        "depth_to": 1.5389714241027832,
                        "absolute_jump": 0.015553593635559082,
                        "relative_jump": 0.01010648631414764
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.4950239658355713,
                        "max": 1.5545978546142578,
                        "median": 1.5233372449874878,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "P": {
                  "pixel": [
                    580,
                    280
                  ],
                  "xyz": [
                    0.42021864575063206,
                    0.052393673388755654,
                    1.5235216617584229
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.5235216617584229,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      580,
                      280
                    ],
                    "requested_pixel": [
                      580,
                      280
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.010203715110145579,
                    "inverse_plane_residual": 0.0004477582115951973,
                    "center_to_median_relative": 0.00012106102673054077,
                    "quantiles": {
                      "min": 1.4950239658355713,
                      "p10": 1.4952728986740111,
                      "median": 1.5233372449874878,
                      "p90": 1.5544277667999267,
                      "max": 1.5545978546142578
                    },
                    "mad": 0.015543699264526367,
                    "std": 0.02099730450580272,
                    "patch_origin": [
                      578,
                      278
                    ],
                    "patch_bounds": [
                      578,
                      278,
                      583,
                      283
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.5544562339782715,
                        1.5545978546142578,
                        1.5545250177383423,
                        1.5543850660324097,
                        1.554216742515564
                      ],
                      [
                        1.538610816001892,
                        1.5389622449874878,
                        1.5389714241027832,
                        1.5388809442520142,
                        1.538597822189331
                      ],
                      [
                        1.5232030153274536,
                        1.5234599113464355,
                        1.5235216617584229,
                        1.5233372449874878,
                        1.5232452154159546
                      ],
                      [
                        1.5088841915130615,
                        1.508979082107544,
                        1.508887529373169,
                        1.5087463855743408,
                        1.5086286067962646
                      ],
                      [
                        1.4950239658355713,
                        1.4952536821365356,
                        1.4953292608261108,
                        1.4953017234802246,
                        1.4951993227005005
                      ]
                    ],
                    "horizontal_profile": [
                      1.5232030153274536,
                      1.5234599113464355,
                      1.5235216617584229,
                      1.5233372449874878,
                      1.5232452154159546
                    ],
                    "vertical_profile": [
                      1.5545250177383423,
                      1.5389714241027832,
                      1.5235216617584229,
                      1.508887529373169,
                      1.4953292608261108
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          578,
                          278
                        ],
                        "to": [
                          578,
                          279
                        ],
                        "depth_from": 1.5544562339782715,
                        "depth_to": 1.538610816001892,
                        "absolute_jump": 0.015845417976379395,
                        "relative_jump": 0.010298522414884615
                      },
                      {
                        "from": [
                          581,
                          279
                        ],
                        "to": [
                          581,
                          280
                        ],
                        "depth_from": 1.5388809442520142,
                        "depth_to": 1.5233372449874878,
                        "absolute_jump": 0.015543699264526367,
                        "relative_jump": 0.010203715110145579
                      },
                      {
                        "from": [
                          579,
                          279
                        ],
                        "to": [
                          579,
                          280
                        ],
                        "depth_from": 1.5389622449874878,
                        "depth_to": 1.5234599113464355,
                        "absolute_jump": 0.015502333641052246,
                        "relative_jump": 0.01017574110456984
                      },
                      {
                        "from": [
                          579,
                          278
                        ],
                        "to": [
                          579,
                          279
                        ],
                        "depth_from": 1.5545978546142578,
                        "depth_to": 1.5389622449874878,
                        "absolute_jump": 0.01563560962677002,
                        "relative_jump": 0.010159839643692586
                      },
                      {
                        "from": [
                          582,
                          278
                        ],
                        "to": [
                          582,
                          279
                        ],
                        "depth_from": 1.554216742515564,
                        "depth_to": 1.538597822189331,
                        "absolute_jump": 0.01561892032623291,
                        "relative_jump": 0.01015139895623155
                      },
                      {
                        "from": [
                          580,
                          279
                        ],
                        "to": [
                          580,
                          280
                        ],
                        "depth_from": 1.5389714241027832,
                        "depth_to": 1.5235216617584229,
                        "absolute_jump": 0.015449762344360352,
                        "relative_jump": 0.010140822235850916
                      },
                      {
                        "from": [
                          578,
                          279
                        ],
                        "to": [
                          578,
                          280
                        ],
                        "depth_from": 1.538610816001892,
                        "depth_to": 1.5232030153274536,
                        "absolute_jump": 0.015407800674438477,
                        "relative_jump": 0.010115395334302273
                      },
                      {
                        "from": [
                          580,
                          278
                        ],
                        "to": [
                          580,
                          279
                        ],
                        "depth_from": 1.5545250177383423,
                        "depth_to": 1.5389714241027832,
                        "absolute_jump": 0.015553593635559082,
                        "relative_jump": 0.01010648631414764
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.4950239658355713,
                        "max": 1.5545978546142578,
                        "median": 1.5233372449874878,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                }
              },
              "segment_quality": {
                "reference": {
                  "sample_count": 45,
                  "valid_sample_count": 45,
                  "relative_line_residual": 3.739355182358343,
                  "quality_is_advisory": true,
                  "warnings": [
                    {
                      "code": "segment_noncollinearity",
                      "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                      "severity": "warning",
                      "relative_line_residual": 3.739355182358343
                    }
                  ],
                  "profile": [
                    {
                      "pixel": [
                        578,
                        457
                      ],
                      "depth": 1.5626282691955566,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.0454545454545,
                        452.97727272727275
                      ],
                      "depth": 1.585387945175171,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.0909090909091,
                        448.95454545454544
                      ],
                      "depth": 1.6092264652252197,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.1363636363636,
                        444.9318181818182
                      ],
                      "depth": 1.6337016820907593,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.1818181818181,
                        440.90909090909093
                      ],
                      "depth": 1.6588332653045654,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.2272727272727,
                        436.8863636363636
                      ],
                      "depth": 1.6847195625305176,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.2727272727273,
                        432.8636363636364
                      ],
                      "depth": 1.7116692066192627,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.3181818181819,
                        428.8409090909091
                      ],
                      "depth": 1.7391748428344727,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.3636363636364,
                        424.8181818181818
                      ],
                      "depth": 1.7674298286437988,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.4090909090909,
                        420.79545454545456
                      ],
                      "depth": 1.7969025373458862,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.4545454545455,
                        416.77272727272725
                      ],
                      "depth": 1.8273465633392334,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5,
                        412.75
                      ],
                      "depth": 1.8585879802703857,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5454545454545,
                        408.72727272727275
                      ],
                      "depth": 1.8910620212554932,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5909090909091,
                        404.70454545454544
                      ],
                      "depth": 1.9247608184814453,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.6363636363636,
                        400.6818181818182
                      ],
                      "depth": 1.9597752094268799,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.6818181818181,
                        396.65909090909093
                      ],
                      "depth": 1.9961704015731812,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.7272727272727,
                        392.6363636363636
                      ],
                      "depth": 2.033989906311035,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.7727272727273,
                        388.6136363636364
                      ],
                      "depth": 2.0720109939575195,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.8181818181819,
                        384.5909090909091
                      ],
                      "depth": 2.112558126449585,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.8636363636364,
                        380.5681818181818
                      ],
                      "depth": 2.1550445556640625,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.9090909090909,
                        376.54545454545456
                      ],
                      "depth": 2.196958541870117,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.9545454545455,
                        372.52272727272725
                      ],
                      "depth": 2.242438554763794,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579,
                        368.5
                      ],
                      "depth": 2.2911007404327393,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.0454545454545,
                        364.47727272727275
                      ],
                      "depth": 2.353015422821045,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.0909090909091,
                        360.4545454545455
                      ],
                      "depth": 2.4051215648651123,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.1363636363636,
                        356.4318181818182
                      ],
                      "depth": 2.4584479331970215,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.1818181818181,
                        352.40909090909093
                      ],
                      "depth": 2.5162885189056396,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.2272727272727,
                        348.3863636363636
                      ],
                      "depth": 2.5770232677459717,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.2727272727273,
                        344.3636363636364
                      ],
                      "depth": 2.6400558948516846,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.3181818181819,
                        340.3409090909091
                      ],
                      "depth": 2.70460844039917,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.3636363636364,
                        336.3181818181818
                      ],
                      "depth": 2.7725188732147217,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.4090909090909,
                        332.29545454545456
                      ],
                      "depth": 2.8430137634277344,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.4545454545455,
                        328.27272727272725
                      ],
                      "depth": 2.9195148944854736,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5,
                        324.25
                      ],
                      "depth": 2.9656271934509277,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5454545454545,
                        320.22727272727275
                      ],
                      "depth": 2.960864782333374,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5909090909091,
                        316.2045454545455
                      ],
                      "depth": 2.9558591842651367,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.6363636363636,
                        312.1818181818182
                      ],
                      "depth": 2.9523630142211914,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.6818181818181,
                        308.1590909090909
                      ],
                      "depth": 2.9504103660583496,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.7272727272727,
                        304.1363636363636
                      ],
                      "depth": 2.9488484859466553,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.7727272727273,
                        300.1136363636364
                      ],
                      "depth": 2.947957754135132,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        579.8181818181819,
                        296.0909090909091
                      ],
                      "depth": 1.4688595533370972,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        579.8636363636364,
                        292.06818181818187
                      ],
                      "depth": 1.465410590171814,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.9090909090909,
                        288.04545454545456
                      ],
                      "depth": 1.464061975479126,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.9545454545455,
                        284.02272727272725
                      ],
                      "depth": 1.4688305854797363,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        580,
                        280
                      ],
                      "depth": 1.5235216617584229,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                },
                "direction": {
                  "sample_count": 45,
                  "valid_sample_count": 45,
                  "relative_line_residual": 3.739355182358343,
                  "quality_is_advisory": true,
                  "warnings": [
                    {
                      "code": "segment_noncollinearity",
                      "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                      "severity": "warning",
                      "relative_line_residual": 3.739355182358343
                    }
                  ],
                  "profile": [
                    {
                      "pixel": [
                        578,
                        457
                      ],
                      "depth": 1.5626282691955566,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.0454545454545,
                        452.97727272727275
                      ],
                      "depth": 1.585387945175171,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.0909090909091,
                        448.95454545454544
                      ],
                      "depth": 1.6092264652252197,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.1363636363636,
                        444.9318181818182
                      ],
                      "depth": 1.6337016820907593,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.1818181818181,
                        440.90909090909093
                      ],
                      "depth": 1.6588332653045654,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.2272727272727,
                        436.8863636363636
                      ],
                      "depth": 1.6847195625305176,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.2727272727273,
                        432.8636363636364
                      ],
                      "depth": 1.7116692066192627,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.3181818181819,
                        428.8409090909091
                      ],
                      "depth": 1.7391748428344727,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.3636363636364,
                        424.8181818181818
                      ],
                      "depth": 1.7674298286437988,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.4090909090909,
                        420.79545454545456
                      ],
                      "depth": 1.7969025373458862,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.4545454545455,
                        416.77272727272725
                      ],
                      "depth": 1.8273465633392334,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5,
                        412.75
                      ],
                      "depth": 1.8585879802703857,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5454545454545,
                        408.72727272727275
                      ],
                      "depth": 1.8910620212554932,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.5909090909091,
                        404.70454545454544
                      ],
                      "depth": 1.9247608184814453,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.6363636363636,
                        400.6818181818182
                      ],
                      "depth": 1.9597752094268799,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.6818181818181,
                        396.65909090909093
                      ],
                      "depth": 1.9961704015731812,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.7272727272727,
                        392.6363636363636
                      ],
                      "depth": 2.033989906311035,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.7727272727273,
                        388.6136363636364
                      ],
                      "depth": 2.0720109939575195,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.8181818181819,
                        384.5909090909091
                      ],
                      "depth": 2.112558126449585,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.8636363636364,
                        380.5681818181818
                      ],
                      "depth": 2.1550445556640625,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.9090909090909,
                        376.54545454545456
                      ],
                      "depth": 2.196958541870117,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        578.9545454545455,
                        372.52272727272725
                      ],
                      "depth": 2.242438554763794,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579,
                        368.5
                      ],
                      "depth": 2.2911007404327393,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.0454545454545,
                        364.47727272727275
                      ],
                      "depth": 2.353015422821045,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.0909090909091,
                        360.4545454545455
                      ],
                      "depth": 2.4051215648651123,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.1363636363636,
                        356.4318181818182
                      ],
                      "depth": 2.4584479331970215,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.1818181818181,
                        352.40909090909093
                      ],
                      "depth": 2.5162885189056396,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.2272727272727,
                        348.3863636363636
                      ],
                      "depth": 2.5770232677459717,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.2727272727273,
                        344.3636363636364
                      ],
                      "depth": 2.6400558948516846,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.3181818181819,
                        340.3409090909091
                      ],
                      "depth": 2.70460844039917,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.3636363636364,
                        336.3181818181818
                      ],
                      "depth": 2.7725188732147217,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.4090909090909,
                        332.29545454545456
                      ],
                      "depth": 2.8430137634277344,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.4545454545455,
                        328.27272727272725
                      ],
                      "depth": 2.9195148944854736,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5,
                        324.25
                      ],
                      "depth": 2.9656271934509277,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5454545454545,
                        320.22727272727275
                      ],
                      "depth": 2.960864782333374,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.5909090909091,
                        316.2045454545455
                      ],
                      "depth": 2.9558591842651367,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.6363636363636,
                        312.1818181818182
                      ],
                      "depth": 2.9523630142211914,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.6818181818181,
                        308.1590909090909
                      ],
                      "depth": 2.9504103660583496,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.7272727272727,
                        304.1363636363636
                      ],
                      "depth": 2.9488484859466553,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.7727272727273,
                        300.1136363636364
                      ],
                      "depth": 2.947957754135132,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        579.8181818181819,
                        296.0909090909091
                      ],
                      "depth": 1.4688595533370972,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        579.8636363636364,
                        292.06818181818187
                      ],
                      "depth": 1.465410590171814,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.9090909090909,
                        288.04545454545456
                      ],
                      "depth": 1.464061975479126,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        579.9545454545455,
                        284.02272727272725
                      ],
                      "depth": 1.4688305854797363,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        580,
                        280
                      ],
                      "depth": 1.5235216617584229,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                }
              },
              "warnings": [
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 3.739355182358343,
                  "segment": "reference"
                },
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 3.739355182358343,
                  "segment": "direction"
                }
              ],
              "sampling_policy": "center-pixel depth sampling",
              "quality_is_advisory": true,
              "M": [
                618,
                277
              ]
            },
            "arguments": {
              "id": "raise_tabletop",
              "kind": "move",
              "mode": "ruler",
              "object_id": "coffee_table_top",
              "reference_id": "table_height",
              "A": [
                578,
                457
              ],
              "B": [
                580,
                280
              ],
              "P": [
                580,
                280
              ],
              "M": [
                618,
                277
              ],
              "length_ratio": "raise_ratio",
              "anchor_fraction": 0,
              "description": "Raise tabletop by 1.5 times measured seat height minus current tabletop height.",
              "edit_prompt": "Raise the coffee tabletop vertically, keeping it level and preserving its size and finish. Extend its supporting legs to keep the feet on the floor. Carry the laptop, mug, and stationery with the tabletop without changing their arrangement. Leave the armchair and the rest of the room unchanged."
            },
            "control_contract": "five-point control",
            "edit_prompt": "Raise the coffee tabletop vertically, keeping it level and preserving its size and finish. Extend its supporting legs to keep the feet on the floor. Carry the laptop, mug, and stationery with the tabletop without changing their arrangement. Leave the armchair and the rest of the room unchanged."
          },
          "note": "Anchor the upward displacement at the tabletop. The locator identifies the table, not a ruler endpoint.",
          "commentary": "not logged",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333,
              410
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              578,
              457
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ],
            "A": [
              578,
              457
            ],
            "B": [
              580,
              280
            ],
            "P": [
              580,
              280
            ],
            "locator": [
              618,
              277
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "measurement": [
              [
                333,
                410
              ],
              [
                330,
                250
              ]
            ],
            "projection axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "move": [
              [
                580,
                280
              ],
              [
                581.3448737975954,
                160.9786689128111
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "Logged target-ruler preview",
              "src": "static/hd/agent/d1-8-preview.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d1-8-preview-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Shifted scene",
              "src": "static/hd/agent/d1-cue-move.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d1-cue-move-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Logged ruler detail",
              "src": "static/hd/agent/d1-8-detail.webp",
              "width": 496,
              "height": 336,
              "thumb": "static/hd/agent/d1-8-detail-sm.webp",
              "thumbWidth": 480
            }
          ]
        },
        {
          "tool": "submit_plan",
          "seq": 30,
          "ok": true,
          "args": {
            "reviewed_revision": 4,
            "summary": "Reviewed one upward MOVE ruler for the coffee tabletop. Visible cushion-top and floor measurements give projected seat height 0.429379; current floor-to-tabletop reference is 0.391589 in prediction units. Rise = 1.5*0.429379 - 0.391589 = 0.252480, so length_ratio = 0.644758 and anchor_fraction = 0. Upright axis closely matches the normal estimated from exposed foreground floor. Preserve tabletop dimensions and level orientation, carry its contents, extend supports with feet remaining on floor, and leave armchair/room unchanged. Single-image depth and approximate floor correspondence limit physical accuracy; overlay is geometry only, not an edited image."
          },
          "result": {
            "status": "submitted",
            "revision": 4,
            "summary": "Reviewed one upward MOVE ruler for the coffee tabletop. Visible cushion-top and floor measurements give projected seat height 0.429379; current floor-to-tabletop reference is 0.391589 in prediction units. Rise = 1.5*0.429379 - 0.391589 = 0.252480, so length_ratio = 0.644758 and anchor_fraction = 0. Upright axis closely matches the normal estimated from exposed foreground floor. Preserve tabletop dimensions and level orientation, carry its contents, extend supports with feet remaining on floor, and leave armchair/room unchanged. Single-image depth and approximate floor correspondence limit physical accuracy; overlay is geometry only, not an edited image.",
            "control_contract": "five-point control",
            "quality_warnings_do_not_block_submission": true
          },
          "note": "Submit the reviewed displacement with the instruction to extend the legs and carry the tabletop contents.",
          "commentary": "The reviewed ruler raises the tabletop anchor upward. Measured heights are approximately 0.4294 for the seat cushion and 0.3916 for the tabletop in relative depth units. The required rise is \\(1.5 × 0.4294 - 0.3916 = 0.2525\\), about 64.5% of the table’s current height. This is an image-based estimate; floor alignment and predicted depth introduce uncertainty.",
          "points": {
            "seat_top": [
              330,
              250
            ],
            "seat_floor": [
              333,
              410
            ],
            "table_top": [
              580,
              280
            ],
            "table_floor": [
              578,
              457
            ],
            "R0": [
              578,
              457
            ],
            "R1": [
              580,
              280
            ],
            "A": [
              578,
              457
            ],
            "B": [
              580,
              280
            ],
            "P": [
              580,
              280
            ],
            "locator": [
              618,
              277
            ]
          },
          "lines": {
            "reference": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "measurement": [
              [
                333,
                410
              ],
              [
                330,
                250
              ]
            ],
            "projection axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "axis": [
              [
                578,
                457
              ],
              [
                580,
                280
              ]
            ],
            "move": [
              [
                580,
                280
              ],
              [
                581.3448737975954,
                160.9786689128111
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "RulerEdit output",
              "src": "static/hd/agent/d1-result.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d1-result-sm.webp",
              "thumbWidth": 480
            }
          ]
        }
      ],
      "submission": {
        "kind": "move",
        "points (x, y)": {
          "A": [
            578,
            457
          ],
          "B": [
            580,
            280
          ],
          "P": [
            580,
            280
          ],
          "R0": [
            578,
            457
          ],
          "R1": [
            580,
            280
          ]
        },
        "locator (x, y)": [
          618,
          277
        ],
        "r": 0.6447580500607812,
        "alpha": 0,
        "edit instruction": "Raise the coffee tabletop vertically, keeping it level and preserving its size and finish. Extend its supporting legs to keep the feet on the floor. Carry the laptop, mug, and stationery with the tabletop without changing their arrangement. Leave the armchair and the rest of the room unchanged."
      }
    },
    {
      "title": "Move the yellow cube",
      "request": "The three blocks are identical cubes resting on the table. Move the yellow block so that its center sits exactly halfway between the centers of the red and blue blocks.",
      "source": {
        "src": "static/hd/agent/d2-source.webp",
        "width": 1536,
        "height": 1024,
        "thumb": "static/hd/agent/d2-source-sm.webp",
        "thumbWidth": 480
      },
      "size": [
        768,
        512
      ],
      "frameBox": null,
      "supplied": null,
      "steps": [
        {
          "tool": "measure_points",
          "seq": 4,
          "ok": true,
          "args": {
            "points": [
              {
                "id": "yellow_top",
                "pixel": [
                  100,
                  266
                ]
              },
              {
                "id": "red_top",
                "pixel": [
                  563,
                  320
                ]
              },
              {
                "id": "blue_top",
                "pixel": [
                  162,
                  112
                ]
              }
            ]
          },
          "result": {
            "yellow_top": {
              "pixel": [
                100,
                266
              ],
              "xyz": [
                -0.18305442387791376,
                0.00677979363180614,
                0.4313826560974121
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 0.4313826560974121,
                "depth_source": "center_sample",
                "sample_pixel": [
                  100,
                  266
                ],
                "requested_pixel": [
                  100,
                  266
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.004111904827700555,
                "inverse_plane_residual": 0.0001229701054853767,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 0.4278786778450012,
                  "p10": 0.42796218395233154,
                  "median": 0.4313826560974121,
                  "p90": 0.43490599393844603,
                  "max": 0.43504977226257324
                },
                "mad": 0.0017738044261932373,
                "std": 0.0024621207859594784,
                "patch_origin": [
                  98,
                  264
                ],
                "patch_bounds": [
                  98,
                  264,
                  103,
                  269
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    0.43479716777801514,
                    0.4348774552345276,
                    0.43492501974105835,
                    0.4350156784057617,
                    0.43504977226257324
                  ],
                  [
                    0.43301719427108765,
                    0.4330795705318451,
                    0.4331332743167877,
                    0.43319636583328247,
                    0.43325209617614746
                  ],
                  [
                    0.4312707185745239,
                    0.43133535981178284,
                    0.4313826560974121,
                    0.43142661452293396,
                    0.4314807653427124
                  ],
                  [
                    0.42960885167121887,
                    0.42965784668922424,
                    0.42966336011886597,
                    0.4296984076499939,
                    0.42975518107414246
                  ],
                  [
                    0.4278786778450012,
                    0.4279417395591736,
                    0.42793962359428406,
                    0.4279928505420685,
                    0.4280568063259125
                  ]
                ],
                "horizontal_profile": [
                  0.4312707185745239,
                  0.43133535981178284,
                  0.4313826560974121,
                  0.43142661452293396,
                  0.4314807653427124
                ],
                "vertical_profile": [
                  0.43492501974105835,
                  0.4331332743167877,
                  0.4313826560974121,
                  0.42966336011886597,
                  0.42793962359428406
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      101,
                      264
                    ],
                    "to": [
                      101,
                      265
                    ],
                    "depth_from": 0.4350156784057617,
                    "depth_to": 0.43319636583328247,
                    "absolute_jump": 0.001819312572479248,
                    "relative_jump": 0.004199741078112873
                  },
                  {
                    "from": [
                      99,
                      264
                    ],
                    "to": [
                      99,
                      265
                    ],
                    "depth_from": 0.4348774552345276,
                    "depth_to": 0.4330795705318451,
                    "absolute_jump": 0.0017978847026824951,
                    "relative_jump": 0.00415139578270708
                  },
                  {
                    "from": [
                      102,
                      264
                    ],
                    "to": [
                      102,
                      265
                    ],
                    "depth_from": 0.43504977226257324,
                    "depth_to": 0.43325209617614746,
                    "absolute_jump": 0.0017976760864257812,
                    "relative_jump": 0.004149261139858165
                  },
                  {
                    "from": [
                      100,
                      264
                    ],
                    "to": [
                      100,
                      265
                    ],
                    "depth_from": 0.43492501974105835,
                    "depth_to": 0.4331332743167877,
                    "absolute_jump": 0.0017917454242706299,
                    "relative_jump": 0.0041367069456782765
                  },
                  {
                    "from": [
                      98,
                      264
                    ],
                    "to": [
                      98,
                      265
                    ],
                    "depth_from": 0.43479716777801514,
                    "depth_to": 0.43301719427108765,
                    "absolute_jump": 0.0017799735069274902,
                    "relative_jump": 0.004110630086927101
                  },
                  {
                    "from": [
                      102,
                      265
                    ],
                    "to": [
                      102,
                      266
                    ],
                    "depth_from": 0.43325209617614746,
                    "depth_to": 0.4314807653427124,
                    "absolute_jump": 0.0017713308334350586,
                    "relative_jump": 0.004105237071293648
                  },
                  {
                    "from": [
                      101,
                      265
                    ],
                    "to": [
                      101,
                      266
                    ],
                    "depth_from": 0.43319636583328247,
                    "depth_to": 0.43142661452293396,
                    "absolute_jump": 0.0017697513103485107,
                    "relative_jump": 0.0041020911802241945
                  },
                  {
                    "from": [
                      100,
                      265
                    ],
                    "to": [
                      100,
                      266
                    ],
                    "depth_from": 0.4331332743167877,
                    "depth_to": 0.4313826560974121,
                    "absolute_jump": 0.0017506182193756104,
                    "relative_jump": 0.004058156243955012
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 0.4278786778450012,
                    "max": 0.43504977226257324,
                    "median": 0.4313826560974121,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "red_top": {
              "pixel": [
                563,
                320
              ],
              "xyz": [
                0.0957390488000043,
                0.0344020545327988,
                0.356336385011673
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 0.356336385011673,
                "depth_source": "center_sample",
                "sample_pixel": [
                  563,
                  320
                ],
                "requested_pixel": [
                  563,
                  320
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.0040429333764891795,
                "inverse_plane_residual": 0.00021742945172618266,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 0.35370975732803345,
                  "p10": 0.35375847220420836,
                  "median": 0.356336385011673,
                  "p90": 0.3591818571090698,
                  "max": 0.35920947790145874
                },
                "mad": 0.0014406442642211914,
                "std": 0.0019229997073407458,
                "patch_origin": [
                  561,
                  318
                ],
                "patch_bounds": [
                  561,
                  318,
                  566,
                  323
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    0.359152227640152,
                    0.3591702878475189,
                    0.35918956995010376,
                    0.3591943383216858,
                    0.35920947790145874
                  ],
                  [
                    0.3577173948287964,
                    0.35774528980255127,
                    0.35777702927589417,
                    0.35780465602874756,
                    0.3578377366065979
                  ],
                  [
                    0.356280118227005,
                    0.35630324482917786,
                    0.356336385011673,
                    0.3563869297504425,
                    0.3564455211162567
                  ],
                  [
                    0.3549860417842865,
                    0.35499510169029236,
                    0.35502660274505615,
                    0.35507190227508545,
                    0.35511985421180725
                  ],
                  [
                    0.35370975732803345,
                    0.35371658205986023,
                    0.35374173521995544,
                    0.35378357768058777,
                    0.3538303077220917
                  ]
                ],
                "horizontal_profile": [
                  0.356280118227005,
                  0.35630324482917786,
                  0.356336385011673,
                  0.3563869297504425,
                  0.3564455211162567
                ],
                "vertical_profile": [
                  0.35918956995010376,
                  0.35777702927589417,
                  0.356336385011673,
                  0.35502660274505615,
                  0.35374173521995544
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      562,
                      319
                    ],
                    "to": [
                      562,
                      320
                    ],
                    "depth_from": 0.35774528980255127,
                    "depth_to": 0.35630324482917786,
                    "absolute_jump": 0.001442044973373413,
                    "relative_jump": 0.0040472406420681666
                  },
                  {
                    "from": [
                      563,
                      319
                    ],
                    "to": [
                      563,
                      320
                    ],
                    "depth_from": 0.35777702927589417,
                    "depth_to": 0.356336385011673,
                    "absolute_jump": 0.0014406442642211914,
                    "relative_jump": 0.0040429333764891795
                  },
                  {
                    "from": [
                      561,
                      319
                    ],
                    "to": [
                      561,
                      320
                    ],
                    "depth_from": 0.3577173948287964,
                    "depth_to": 0.356280118227005,
                    "absolute_jump": 0.0014372766017913818,
                    "relative_jump": 0.004034119582489911
                  },
                  {
                    "from": [
                      561,
                      318
                    ],
                    "to": [
                      561,
                      319
                    ],
                    "depth_from": 0.359152227640152,
                    "depth_to": 0.3577173948287964,
                    "absolute_jump": 0.0014348328113555908,
                    "relative_jump": 0.004011079226500299
                  },
                  {
                    "from": [
                      562,
                      318
                    ],
                    "to": [
                      562,
                      319
                    ],
                    "depth_from": 0.3591702878475189,
                    "depth_to": 0.35774528980255127,
                    "absolute_jump": 0.0014249980449676514,
                    "relative_jump": 0.003983275491213718
                  },
                  {
                    "from": [
                      564,
                      319
                    ],
                    "to": [
                      564,
                      320
                    ],
                    "depth_from": 0.35780465602874756,
                    "depth_to": 0.3563869297504425,
                    "absolute_jump": 0.0014177262783050537,
                    "relative_jump": 0.003978053514189779
                  },
                  {
                    "from": [
                      563,
                      318
                    ],
                    "to": [
                      563,
                      319
                    ],
                    "depth_from": 0.35918956995010376,
                    "depth_to": 0.35777702927589417,
                    "absolute_jump": 0.0014125406742095947,
                    "relative_jump": 0.003948103311910324
                  },
                  {
                    "from": [
                      565,
                      319
                    ],
                    "to": [
                      565,
                      320
                    ],
                    "depth_from": 0.3578377366065979,
                    "depth_to": 0.3564455211162567,
                    "absolute_jump": 0.0013922154903411865,
                    "relative_jump": 0.003905829665025045
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 0.35370975732803345,
                    "max": 0.35920947790145874,
                    "median": 0.356336385011673,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "blue_top": {
              "pixel": [
                162,
                112
              ],
              "xyz": [
                -0.386154108552117,
                -0.2501720805545405,
                1.1647224426269531
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 1.1647224426269531,
                "depth_source": "center_sample",
                "sample_pixel": [
                  162,
                  112
                ],
                "requested_pixel": [
                  162,
                  112
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.013580755287748138,
                "inverse_plane_residual": 0.006556158218589553,
                "center_to_median_relative": 0.00007093355000308606,
                "quantiles": {
                  "min": 1.1468333005905151,
                  "p10": 1.1491650342941284,
                  "median": 1.1646398305892944,
                  "p90": 1.1972690582275392,
                  "max": 1.1977359056472778
                },
                "mad": 0.015816688537597656,
                "std": 0.018350064293819808,
                "patch_origin": [
                  160,
                  110
                ],
                "patch_bounds": [
                  160,
                  110,
                  165,
                  115
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    1.1969013214111328,
                    1.196942687034607,
                    1.1975657939910889,
                    1.1977359056472778,
                    1.1974866390228271
                  ],
                  [
                    1.1820842027664185,
                    1.1818480491638184,
                    1.1818444728851318,
                    1.1819496154785156,
                    1.181660532951355
                  ],
                  [
                    1.1646398305892944,
                    1.164866328239441,
                    1.1647224426269531,
                    1.1646243333816528,
                    1.1642173528671265
                  ],
                  [
                    1.1488231420516968,
                    1.1496778726577759,
                    1.1509186029434204,
                    1.1520932912826538,
                    1.1535532474517822
                  ],
                  [
                    1.1468333005905151,
                    1.1484483480453491,
                    1.150194764137268,
                    1.1513099670410156,
                    1.1526323556900024
                  ]
                ],
                "horizontal_profile": [
                  1.1646398305892944,
                  1.164866328239441,
                  1.1647224426269531,
                  1.1646243333816528,
                  1.1642173528671265
                ],
                "vertical_profile": [
                  1.1975657939910889,
                  1.1818444728851318,
                  1.1647224426269531,
                  1.1509186029434204,
                  1.150194764137268
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      164,
                      111
                    ],
                    "to": [
                      164,
                      112
                    ],
                    "depth_from": 1.181660532951355,
                    "depth_to": 1.1642173528671265,
                    "absolute_jump": 0.017443180084228516,
                    "relative_jump": 0.01498275218220298
                  },
                  {
                    "from": [
                      160,
                      111
                    ],
                    "to": [
                      160,
                      112
                    ],
                    "depth_from": 1.1820842027664185,
                    "depth_to": 1.1646398305892944,
                    "absolute_jump": 0.017444372177124023,
                    "relative_jump": 0.014978340701517457
                  },
                  {
                    "from": [
                      163,
                      111
                    ],
                    "to": [
                      163,
                      112
                    ],
                    "depth_from": 1.1819496154785156,
                    "depth_to": 1.1646243333816528,
                    "absolute_jump": 0.017325282096862793,
                    "relative_jump": 0.014876283794068055
                  },
                  {
                    "from": [
                      162,
                      111
                    ],
                    "to": [
                      162,
                      112
                    ],
                    "depth_from": 1.1818444728851318,
                    "depth_to": 1.1647224426269531,
                    "absolute_jump": 0.01712203025817871,
                    "relative_jump": 0.014700524031769425
                  },
                  {
                    "from": [
                      161,
                      111
                    ],
                    "to": [
                      161,
                      112
                    ],
                    "depth_from": 1.1818480491638184,
                    "depth_to": 1.164866328239441,
                    "absolute_jump": 0.01698172092437744,
                    "relative_jump": 0.014578257189426468
                  },
                  {
                    "from": [
                      160,
                      112
                    ],
                    "to": [
                      160,
                      113
                    ],
                    "depth_from": 1.1646398305892944,
                    "depth_to": 1.1488231420516968,
                    "absolute_jump": 0.015816688537597656,
                    "relative_jump": 0.013767731479843316
                  },
                  {
                    "from": [
                      164,
                      110
                    ],
                    "to": [
                      164,
                      111
                    ],
                    "depth_from": 1.1974866390228271,
                    "depth_to": 1.181660532951355,
                    "absolute_jump": 0.015826106071472168,
                    "relative_jump": 0.013393107098148022
                  },
                  {
                    "from": [
                      163,
                      110
                    ],
                    "to": [
                      163,
                      111
                    ],
                    "depth_from": 1.1977359056472778,
                    "depth_to": 1.1819496154785156,
                    "absolute_jump": 0.015786290168762207,
                    "relative_jump": 0.013356144764572798
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 1.1468333005905151,
                    "max": 1.1977359056472778,
                    "median": 1.1646398305892944,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            }
          },
          "note": "Lift the top-face centers. For equal cubes on one table, the common center-to-top offset cancels in the displacement.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ]
          },
          "lines": {},
          "region": null,
          "images": []
        },
        {
          "tool": "run_bash",
          "seq": 7,
          "ok": true,
          "args": {
            "command": "python - <<'PY'\nimport json,numpy as np\ns=json.load(open('/inputs/state.json')); print(s.keys()); print(np.load('/inputs/prediction.npz').files)\nprint(json.load(open('/inputs/frame.json')).keys())\nPY"
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "dict_keys(['harness_protocol', 'control_contract', 'revision', 'points', 'scalars', 'relations', 'references', 'edits', 'status'])\n['depth', 'mask', 'K', 'intrinsics', 'normalized_intrinsics', 'depth_input_size', 'rgb_sha256', 'metadata']\ndict_keys(['schema', 'source_sha256', 'prediction_sha256', 'image_size', 'depth_input_size', 'intrinsics', 'lift_policy', 'units'])\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 0.09728696569800377,
            "execution_ok": true
          },
          "note": "Check which saved point and depth fields are available for the midpoint calculation.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ]
          },
          "lines": {},
          "region": null,
          "images": []
        },
        {
          "tool": "write_file",
          "seq": 10,
          "ok": true,
          "args": {
            "path": "solve.py",
            "content": "import numpy as np,json\nfrom scipy.spatial import cKDTree\ns=json.load(open('/inputs/state.json')); pts=s['points']; print(pts)\nn=np.load('/inputs/prediction.npz'); D=n['depth']; K=n['K']; print(K)\ny,r,b=[np.array(pts[k]['xyz']) for k in ['yellow_top','red_top','blue_top']]; v=(r+b)/2-y; print('v',v,'L',np.linalg.norm(v),'ratio',np.linalg.norm(v)/np.linalg.norm(r-b))\n# table samples away from blocks\nxx,yy=np.meshgrid(np.arange(210,470),np.arange(155,290)); z=D[yy,xx]; X=np.stack(((xx-K[0,2])*z/K[0,0],(yy-K[1,2])*z/K[1,1],z),-1).reshape(-1,3); pix=np.stack((xx,yy),-1).reshape(-1,2)\nq=v/np.linalg.norm(v); # pairs perpendicular proximity\nu=np.cross(q,[0,0,1]);u/=np.linalg.norm(u);w=np.cross(q,u)\nfeat=np.stack((X@u,X@w),1); tree=cKDTree(feat); dist,idx=tree.query(feat,k=30)\nbest=None\nfor i in range(len(X)):\n for j in idx[i,1:]:\n  t=(X[j]-X[i])@q\n  if t<.1:continue\n  e=np.linalg.norm((X[j]-X[i])-t*q)/t\n  if best is None or e<best[0]:best=(e,i,j,t)\ne,i,j,t=best\nprint('best',e,pix[i],pix[j],t)\n# keep A, adjust B x y within rounding cell to exact direction using fixed z\nA=X[i]; bz=X[j,2]; fac=(bz-A[2])/v[2]; B=A+fac*v; bp=(K@B)[:2]/B[2]\nprint('controls',pix[i],bp, 'round',np.rint(bp),'old',pix[j]);print('target projected',(K@((r+b)/2))[:2]/((r+b)/2)[2])\njson.dump({'A':pix[i].tolist(),'B':bp.tolist(),'ratio':float(np.linalg.norm(v)/np.linalg.norm(r-b))},open('/work/solution.json','w'))\n"
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "wrote solve.py\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 0.033916718792170286,
            "execution_ok": true
          },
          "note": "Set up a midpoint calculation and search the tabletop for two visible samples that encode its direction.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ]
          },
          "lines": {},
          "region": null,
          "images": [],
          "filename": "solve.py",
          "fileAction": "Created file",
          "fileBytes": 1399
        },
        {
          "tool": "run_python",
          "seq": 13,
          "ok": true,
          "args": {
            "path": "solve.py",
            "timeout_seconds": 60
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "{'yellow_top': {'pixel': [100.0, 266.0], 'xyz': [-0.18305442387791376, 0.00677979363180614, 0.4313826560974121], 'quality': {'policy': 'center-pixel depth sampling', 'depth': 0.4313826560974121, 'depth_source': 'center_sample', 'sample_pixel': [100, 266], 'requested_pixel': [100.0, 266.0], 'depth_available': True, 'quality_is_advisory': True, 'warnings': [], 'sample_count': 25, 'patch_sample_count': 25, 'invalid_count': 0, 'valid_fraction': 1.0, 'neighborhood_clipped': False, 'inlier_count': 25, 'relative_mad': 0.004111904827700555, 'inverse_plane_residual': 0.0001229701054853767, 'center_to_median_relative': 0.0, 'quantiles': {'min': 0.4278786778450012, 'p10': 0.42796218395233154, 'median': 0.4313826560974121, 'p90': 0.43490599393844603, 'max': 0.43504977226257324}, 'mad': 0.0017738044261932373, 'std': 0.0024621207859594784, 'patch_origin': [98, 264], 'patch_bounds': [98, 264, 103, 269], 'radius': 2, 'patch_depth': [[0.43479716777801514, 0.4348774552345276, 0.43492501974105835, 0.4350156784057617, 0.43504977226257324], [0.43301719427108765, 0.4330795705318451, 0.4331332743167877, 0.43319636583328247, 0.43325209617614746], [0.4312707185745239, 0.43133535981178284, 0.4313826560974121, 0.43142661452293396, 0.4314807653427124], [0.42960885167121887, 0.42965784668922424, 0.42966336011886597, 0.4296984076499939, 0.42975518107414246], [0.4278786778450012, 0.4279417395591736, 0.42793962359428406, 0.4279928505420685, 0.4280568063259125]], 'horizontal_profile': [0.4312707185745239, 0.43133535981178284, 0.4313826560974121, 0.43142661452293396, 0.4314807653427124], 'vertical_profile': [0.43492501974105835, 0.4331332743167877, 0.4313826560974121, 0.42966336011886597, 0.42793962359428406], 'largest_neighbor_jumps': [{'from': [101, 264], 'to': [101, 265], 'depth_from': 0.4350156784057617, 'depth_to': 0.43319636583328247, 'absolute_jump': 0.001819312572479248, 'relative_jump': 0.004199741078112873}, {'from': [99, 264], 'to': [99, 265], 'depth_from': 0.4348774552345276, 'depth_to': 0.4330795705318451, 'absolute_jump': 0.0017978847026824951, 'relative_jump': 0.00415139578270708}, {'from': [102, 264], 'to': [102, 265], 'depth_from': 0.43504977226257324, 'depth_to': 0.43325209617614746, 'absolute_jump': 0.0017976760864257812, 'relative_jump': 0.004149261139858165}, {'from': [100, 264], 'to': [100, 265], 'depth_from': 0.43492501974105835, 'depth_to': 0.4331332743167877, 'absolute_jump': 0.0017917454242706299, 'relative_jump': 0.0041367069456782765}, {'from': [98, 264], 'to': [98, 265], 'depth_from': 0.43479716777801514, 'depth_to': 0.43301719427108765, 'absolute_jump': 0.0017799735069274902, 'relative_jump': 0.004110630086927101}, {'from': [102, 265], 'to': [102, 266], 'depth_from': 0.43325209617614746, 'depth_to': 0.4314807653427124, 'absolute_jump': 0.0017713308334350586, 'relative_jump': 0.004105237071293648}, {'from': [101, 265], 'to': [101, 266], 'depth_from': 0.43319636583328247, 'depth_to': 0.43142661452293396, 'absolute_jump': 0.0017697513103485107, 'relative_jump': 0.0041020911802241945}, {'from': [100, 265], 'to': [100, 266], 'depth_from': 0.4331332743167877, 'depth_to': 0.4313826560974121, 'absolute_jump': 0.0017506182193756104, 'relative_jump': 0.004058156243955012}], 'depth_groups': [{'count': 25, 'min': 0.4278786778450012, 'max': 0.43504977226257324, 'median': 0.4313826560974121, 'contains_center': True}], 'confidence': None}}, 'red_top': {'pixel': [563.0, 320.0], 'xyz': [0.0957390488000043, 0.0344020545327988, 0.356336385011673], 'quality': {'policy': 'center-pixel depth sampling', 'depth': 0.356336385011673, 'depth_source': 'center_sample', 'sample_pixel': [563, 320], 'requested_pixel': [563.0, 320.0], 'depth_available': True, 'quality_is_advisory': True, 'warnings': [], 'sample_count': 25, 'patch_sample_count': 25, 'invalid_count': 0, 'valid_fraction': 1.0, 'neighborhood_clipped': False, 'inlier_count': 25, 'relative_mad': 0.0040429333764891795, 'inverse_plane_residual': 0.00021742945172618266, 'center_to_median_relative': 0.0, 'quantiles': {'min': 0.35370975732803345, 'p10': 0.35375847220420836, 'median': 0.356336385011673, 'p90': 0.3591818571090698, 'max': 0.35920947790145874}, 'mad': 0.0014406442642211914, 'std': 0.0019229997073407458, 'patch_origin': [561, 318], 'patch_bounds': [561, 318, 566, 323], 'radius': 2, 'patch_depth': [[0.359152227640152, 0.3591702878475189, 0.35918956995010376, 0.3591943383216858, 0.35920947790145874], [0.3577173948287964, 0.35774528980255127, 0.35777702927589417, 0.35780465602874756, 0.3578377366065979], [0.356280118227005, 0.35630324482917786, 0.356336385011673, 0.3563869297504425, 0.3564455211162567], [0.3549860417842865, 0.35499510169029236, 0.35502660274505615, 0.35507190227508545, 0.35511985421180725], [0.35370975732803345, 0.35371658205986023, 0.35374173521995544, 0.35378357768058777, 0.3538303077220917]], 'horizontal_profile': [0.356280118227005, 0.35630324482917786, 0.356336385011673, 0.3563869297504425, 0.3564455211162567], 'vertical_profile': [0.35918956995010376, 0.35777702927589417, 0.356336385011673, 0.35502660274505615, 0.35374173521995544], 'largest_neighbor_jumps': [{'from': [562, 319], 'to': [562, 320], 'depth_from': 0.35774528980255127, 'depth_to': 0.35630324482917786, 'absolute_jump': 0.001442044973373413, 'relative_jump': 0.0040472406420681666}, {'from': [563, 319], 'to': [563, 320], 'depth_from': 0.35777702927589417, 'depth_to': 0.356336385011673, 'absolute_jump': 0.0014406442642211914, 'relative_jump': 0.0040429333764891795}, {'from': [561, 319], 'to': [561, 320], 'depth_from': 0.3577173948287964, 'depth_to': 0.356280118227005, 'absolute_jump': 0.0014372766017913818, 'relative_jump': 0.004034119582489911}, {'from': [561, 318], 'to': [561, 319], 'depth_from': 0.359152227640152, 'depth_to': 0.3577173948287964, 'absolute_jump': 0.0014348328113555908, 'relative_jump': 0.004011079226500299}, {'from': [562, 318], 'to': [562, 319], 'depth_from': 0.3591702878475189, 'depth_to': 0.35774528980255127, 'absolute_jump': 0.0014249980449676514, 'relative_jump': 0.003983275491213718}, {'from': [564, 319], 'to': [564, 320], 'depth_from': 0.35780465602874756, 'depth_to': 0.3563869297504425, 'absolute_jump': 0.0014177262783050537, 'relative_jump': 0.003978053514189779}, {'from': [563, 318], 'to': [563, 319], 'depth_from': 0.35918956995010376, 'depth_to': 0.35777702927589417, 'absolute_jump': 0.0014125406742095947, 'relative_jump': 0.003948103311910324}, {'from': [565, 319], 'to': [565, 320], 'depth_from': 0.3578377366065979, 'depth_to': 0.3564455211162567, 'absolute_jump': 0.0013922154903411865, 'relative_jump': 0.003905829665025045}], 'depth_groups': [{'count': 25, 'min': 0.35370975732803345, 'max': 0.35920947790145874, 'median': 0.356336385011673, 'contains_center': True}], 'confidence': None}}, 'blue_top': {'pixel': [162.0, 112.0], 'xyz': [-0.386154108552117, -0.2501720805545405, 1.1647224426269531], 'quality': {'policy': 'center-pixel depth sampling', 'depth': 1.1647224426269531, 'depth_source': 'center_sample', 'sample_pixel': [162, 112], 'requested_pixel': [162.0, 112.0], 'depth_available': True, 'quality_is_advisory': True, 'warnings': [], 'sample_count': 25, 'patch_sample_count': 25, 'invalid_count': 0, 'valid_fraction': 1.0, 'neighborhood_clipped': False, 'inlier_count': 25, 'relative_mad': 0.013580755287748138, 'inverse_plane_residual': 0.006556158218589553, 'center_to_median_relative': 7.093355000308606e-05, 'quantiles': {'min': 1.1468333005905151, 'p10': 1.1491650342941284, 'median': 1.1646398305892944, 'p90': 1.1972690582275392, 'max': 1.1977359056472778}, 'mad': 0.015816688537597656, 'std': 0.018350064293819808, 'patch_origin': [160, 110], 'patch_bounds': [160, 110, 165, 115], 'radius': 2, 'patch_depth': [[1.1969013214111328, 1.196942687034607, 1.1975657939910889, 1.1977359056472778, 1.1974866390228271], [1.1820842027664185, 1.1818480491638184, 1.1818444728851318, 1.1819496154785156, 1.181660532951355], [1.1646398305892944, 1.164866328239441, 1.1647224426269531, 1.1646243333816528, 1.1642173528671265], [1.1488231420516968, 1.1496778726577759, 1.1509186029434204, 1.1520932912826538, 1.1535532474517822], [1.1468333005905151, 1.1484483480453491, 1.150194764137268, 1.1513099670410156, 1.1526323556900024]], 'horizontal_profile': [1.1646398305892944, 1.164866328239441, 1.1647224426269531, 1.1646243333816528, 1.1642173528671265], 'vertical_profile': [1.1975657939910889, 1.1818444728851318, 1.1647224426269531, 1.1509186029434204, 1.150194764137268], 'largest_neighbor_jumps': [{'from': [164, 111], 'to': [164, 112], 'depth_from': 1.181660532951355, 'depth_to': 1.1642173528671265, 'absolute_jump': 0.017443180084228516, 'relative_jump': 0.01498275218220298}, {'from': [160, 111], 'to': [160, 112], 'depth_from': 1.1820842027664185, 'depth_to': 1.1646398305892944, 'absolute_jump': 0.017444372177124023, 'relative_jump': 0.014978340701517457}, {'from': [163, 111], 'to': [163, 112], 'depth_from': 1.1819496154785156, 'depth_to': 1.1646243333816528, 'absolute_jump': 0.017325282096862793, 'relative_jump': 0.014876283794068055}, {'from': [162, 111], 'to': [162, 112], 'depth_from': 1.1818444728851318, 'depth_to': 1.1647224426269531, 'absolute_jump': 0.01712203025817871, 'relative_jump': 0.014700524031769425}, {'from': [161, 111], 'to': [161, 112], 'depth_from': 1.1818480491638184, 'depth_to': 1.164866328239441, 'absolute_jump': 0.01698172092437744, 'relative_jump': 0.014578257189426468}, {'from': [160, 112], 'to': [160, 113], 'depth_from': 1.1646398305892944, 'depth_to': 1.1488231420516968, 'absolute_jump': 0.015816688537597656, 'relative_jump': 0.013767731479843316}, {'from': [164, 110], 'to': [164, 111], 'depth_from': 1.1974866390228271, 'depth_to': 1.181660532951355, 'absolute_jump': 0.015826106071472168, 'relative_jump': 0.013393107098148022}, {'from': [163, 110], 'to': [163, 111], 'depth_from': 1.1977359056472778, 'depth_to': 1.1819496154785156, 'absolute_jump': 0.015786290168762207, 'relative_jump': 0.013356144764572798}], 'depth_groups': [{'count': 25, 'min': 1.1468333005905151, 'max': 1.1977359056472778, 'median': 1.1646398305892944, 'contains_center': True}], 'confidence': None}}}\n[[668.09083557   0.         383.5       ]\n [  0.         668.09082031 255.5       ]\n [  0.           0.           1.        ]]\nv [ 0.03784689 -0.11466481  0.32914676] L 0.3505966248936662 ratio 0.3565855887347109\nbest 0.013999708547866946 [210 184] [235 169] 0.10854203886412193\ncontrols [210 184] [234.88971421 167.9674042 ] round [235. 168.] old [235 169]\ntarget projected [255.94172519 160.72787741]\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 1.886307931970805,
            "execution_ok": true
          },
          "note": "Compute the red-blue midpoint and the move vector. The first candidate axis is approximate.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ]
          },
          "lines": {},
          "region": null,
          "images": [],
          "filename": "solve.py"
        },
        {
          "tool": "run_bash",
          "seq": 16,
          "ok": true,
          "args": {
            "command": "sed -i \"s/print(pts)//;s/np.arange(210,470),np.arange(155,290)/np.arange(30,730),np.arange(155,480)/;s/k=30/k=12/;s/print('controls'/print('controls'/\" solve.py\npython solve.py",
            "timeout_seconds": 60
          },
          "result": {
            "exit_code": 0,
            "stop_reason": null,
            "stdout": "[[668.09083557   0.         383.5       ]\n [  0.         668.09082031 255.5       ]\n [  0.           0.           1.        ]]\nv [ 0.03784689 -0.11466481  0.32914676] L 0.3505966248936662 ratio 0.3565855887347109\nbest 2.9542505615960097e-05 [ 71 426] [155 339] 0.10236712320300499\ncontrols [ 71 426] [154.99547166 339.00079151] round [155. 339.] old [155 339]\ntarget projected [255.94172519 160.72787741]\n",
            "stderr": "",
            "truncated": {
              "stdout": false,
              "stderr": false
            },
            "elapsed_sec": 4.133900100365281,
            "execution_ok": true
          },
          "note": "Search a larger region; the new pair matches the desired 3D direction more closely.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ],
            "candidate_A": [
              71,
              426
            ],
            "candidate_B": [
              154.99547166,
              339.00079151
            ]
          },
          "lines": {
            "candidate axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "set_reference",
          "seq": 19,
          "ok": true,
          "args": {
            "id": "red_blue",
            "R0": [
              563,
              320
            ],
            "R1": [
              162,
              112
            ]
          },
          "result": {
            "R0": [
              563,
              320
            ],
            "R1": [
              162,
              112
            ],
            "length": 0.9832046946644827,
            "locked": false,
            "segment_quality": {
              "sample_count": 113,
              "valid_sample_count": 113,
              "relative_line_residual": 0.1359091995911236,
              "quality_is_advisory": true,
              "warnings": [
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 0.1359091995911236
                }
              ],
              "profile": [
                {
                  "pixel": [
                    563,
                    320
                  ],
                  "depth": 0.356336385011673,
                  "warnings": []
                },
                {
                  "pixel": [
                    559.4196428571429,
                    318.14285714285717
                  ],
                  "depth": 0.3591764569282532,
                  "warnings": []
                },
                {
                  "pixel": [
                    555.8392857142857,
                    316.2857142857143
                  ],
                  "depth": 0.3618602156639099,
                  "warnings": []
                },
                {
                  "pixel": [
                    552.2589285714286,
                    314.42857142857144
                  ],
                  "depth": 0.364643931388855,
                  "warnings": []
                },
                {
                  "pixel": [
                    548.6785714285714,
                    312.57142857142856
                  ],
                  "depth": 0.3660161793231964,
                  "warnings": []
                },
                {
                  "pixel": [
                    545.0982142857143,
                    310.7142857142857
                  ],
                  "depth": 0.36880940198898315,
                  "warnings": []
                },
                {
                  "pixel": [
                    541.5178571428571,
                    308.85714285714283
                  ],
                  "depth": 0.37173697352409363,
                  "warnings": []
                },
                {
                  "pixel": [
                    537.9375,
                    307
                  ],
                  "depth": 0.3746853768825531,
                  "warnings": []
                },
                {
                  "pixel": [
                    534.3571428571429,
                    305.14285714285717
                  ],
                  "depth": 0.3776303827762604,
                  "warnings": []
                },
                {
                  "pixel": [
                    530.7767857142857,
                    303.2857142857143
                  ],
                  "depth": 0.3810792565345764,
                  "warnings": [
                    "inverse_depth_nonplanarity",
                    "adjacent_depth_jump",
                    "possible_depth_layers"
                  ]
                },
                {
                  "pixel": [
                    527.1964285714286,
                    301.42857142857144
                  ],
                  "depth": 0.5304481387138367,
                  "warnings": [
                    "inverse_depth_nonplanarity",
                    "adjacent_depth_jump",
                    "possible_depth_layers"
                  ]
                },
                {
                  "pixel": [
                    523.6160714285714,
                    299.57142857142856
                  ],
                  "depth": 0.5320485830307007,
                  "warnings": []
                },
                {
                  "pixel": [
                    520.0357142857143,
                    297.7142857142857
                  ],
                  "depth": 0.5362894535064697,
                  "warnings": []
                },
                {
                  "pixel": [
                    516.4553571428571,
                    295.85714285714283
                  ],
                  "depth": 0.5405137538909912,
                  "warnings": []
                },
                {
                  "pixel": [
                    512.875,
                    294
                  ],
                  "depth": 0.5448356866836548,
                  "warnings": []
                },
                {
                  "pixel": [
                    509.2946428571429,
                    292.14285714285717
                  ],
                  "depth": 0.549185574054718,
                  "warnings": []
                },
                {
                  "pixel": [
                    505.7142857142857,
                    290.2857142857143
                  ],
                  "depth": 0.553571879863739,
                  "warnings": []
                },
                {
                  "pixel": [
                    502.13392857142856,
                    288.42857142857144
                  ],
                  "depth": 0.5579748749732971,
                  "warnings": []
                },
                {
                  "pixel": [
                    498.55357142857144,
                    286.57142857142856
                  ],
                  "depth": 0.560188889503479,
                  "warnings": []
                },
                {
                  "pixel": [
                    494.9732142857143,
                    284.7142857142857
                  ],
                  "depth": 0.5648614764213562,
                  "warnings": []
                },
                {
                  "pixel": [
                    491.3928571428571,
                    282.85714285714283
                  ],
                  "depth": 0.5694237947463989,
                  "warnings": []
                },
                {
                  "pixel": [
                    487.8125,
                    281
                  ],
                  "depth": 0.5740290880203247,
                  "warnings": []
                },
                {
                  "pixel": [
                    484.2321428571429,
                    279.1428571428571
                  ],
                  "depth": 0.5788483619689941,
                  "warnings": []
                },
                {
                  "pixel": [
                    480.6517857142857,
                    277.2857142857143
                  ],
                  "depth": 0.5836402177810669,
                  "warnings": []
                },
                {
                  "pixel": [
                    477.07142857142856,
                    275.42857142857144
                  ],
                  "depth": 0.5884751081466675,
                  "warnings": []
                },
                {
                  "pixel": [
                    473.49107142857144,
                    273.57142857142856
                  ],
                  "depth": 0.5909132957458496,
                  "warnings": []
                },
                {
                  "pixel": [
                    469.9107142857143,
                    271.7142857142857
                  ],
                  "depth": 0.5960248708724976,
                  "warnings": []
                },
                {
                  "pixel": [
                    466.3303571428571,
                    269.85714285714283
                  ],
                  "depth": 0.6010591387748718,
                  "warnings": []
                },
                {
                  "pixel": [
                    462.75,
                    268
                  ],
                  "depth": 0.6063023209571838,
                  "warnings": []
                },
                {
                  "pixel": [
                    459.1696428571429,
                    266.1428571428571
                  ],
                  "depth": 0.6113970279693604,
                  "warnings": []
                },
                {
                  "pixel": [
                    455.5892857142857,
                    264.2857142857143
                  ],
                  "depth": 0.6168550252914429,
                  "warnings": []
                },
                {
                  "pixel": [
                    452.00892857142856,
                    262.42857142857144
                  ],
                  "depth": 0.6221745014190674,
                  "warnings": []
                },
                {
                  "pixel": [
                    448.42857142857144,
                    260.57142857142856
                  ],
                  "depth": 0.6248010396957397,
                  "warnings": []
                },
                {
                  "pixel": [
                    444.8482142857143,
                    258.7142857142857
                  ],
                  "depth": 0.6304515600204468,
                  "warnings": []
                },
                {
                  "pixel": [
                    441.2678571428571,
                    256.85714285714283
                  ],
                  "depth": 0.6361008286476135,
                  "warnings": []
                },
                {
                  "pixel": [
                    437.6875,
                    255
                  ],
                  "depth": 0.641897439956665,
                  "warnings": []
                },
                {
                  "pixel": [
                    434.1071428571429,
                    253.14285714285714
                  ],
                  "depth": 0.6477294564247131,
                  "warnings": []
                },
                {
                  "pixel": [
                    430.5267857142857,
                    251.28571428571428
                  ],
                  "depth": 0.6538459658622742,
                  "warnings": []
                },
                {
                  "pixel": [
                    426.94642857142856,
                    249.42857142857144
                  ],
                  "depth": 0.6599735617637634,
                  "warnings": []
                },
                {
                  "pixel": [
                    423.36607142857144,
                    247.57142857142856
                  ],
                  "depth": 0.6629453301429749,
                  "warnings": []
                },
                {
                  "pixel": [
                    419.7857142857143,
                    245.71428571428572
                  ],
                  "depth": 0.6692531704902649,
                  "warnings": []
                },
                {
                  "pixel": [
                    416.2053571428571,
                    243.85714285714286
                  ],
                  "depth": 0.6754248142242432,
                  "warnings": []
                },
                {
                  "pixel": [
                    412.625,
                    242
                  ],
                  "depth": 0.6818180084228516,
                  "warnings": []
                },
                {
                  "pixel": [
                    409.0446428571429,
                    240.14285714285714
                  ],
                  "depth": 0.6884170770645142,
                  "warnings": []
                },
                {
                  "pixel": [
                    405.4642857142857,
                    238.28571428571428
                  ],
                  "depth": 0.6949813365936279,
                  "warnings": []
                },
                {
                  "pixel": [
                    401.88392857142856,
                    236.42857142857144
                  ],
                  "depth": 0.7019162178039551,
                  "warnings": []
                },
                {
                  "pixel": [
                    398.30357142857144,
                    234.57142857142856
                  ],
                  "depth": 0.7052809596061707,
                  "warnings": []
                },
                {
                  "pixel": [
                    394.7232142857143,
                    232.71428571428572
                  ],
                  "depth": 0.7123309373855591,
                  "warnings": []
                },
                {
                  "pixel": [
                    391.1428571428571,
                    230.85714285714286
                  ],
                  "depth": 0.719597339630127,
                  "warnings": []
                },
                {
                  "pixel": [
                    387.5625,
                    229
                  ],
                  "depth": 0.7268469929695129,
                  "warnings": []
                },
                {
                  "pixel": [
                    383.9821428571429,
                    227.14285714285714
                  ],
                  "depth": 0.7340437173843384,
                  "warnings": []
                },
                {
                  "pixel": [
                    380.4017857142857,
                    225.28571428571428
                  ],
                  "depth": 0.7416660785675049,
                  "warnings": []
                },
                {
                  "pixel": [
                    376.82142857142856,
                    223.42857142857144
                  ],
                  "depth": 0.7495741248130798,
                  "warnings": []
                },
                {
                  "pixel": [
                    373.24107142857144,
                    221.57142857142856
                  ],
                  "depth": 0.7534343004226685,
                  "warnings": []
                },
                {
                  "pixel": [
                    369.6607142857143,
                    219.71428571428572
                  ],
                  "depth": 0.7612517476081848,
                  "warnings": []
                },
                {
                  "pixel": [
                    366.0803571428571,
                    217.85714285714283
                  ],
                  "depth": 0.7692223787307739,
                  "warnings": []
                },
                {
                  "pixel": [
                    362.5,
                    216
                  ],
                  "depth": 0.7772825360298157,
                  "warnings": []
                },
                {
                  "pixel": [
                    358.9196428571429,
                    214.14285714285714
                  ],
                  "depth": 0.7854738831520081,
                  "warnings": []
                },
                {
                  "pixel": [
                    355.3392857142857,
                    212.28571428571428
                  ],
                  "depth": 0.7940477728843689,
                  "warnings": []
                },
                {
                  "pixel": [
                    351.75892857142856,
                    210.42857142857144
                  ],
                  "depth": 0.8026503324508667,
                  "warnings": []
                },
                {
                  "pixel": [
                    348.17857142857144,
                    208.57142857142856
                  ],
                  "depth": 0.8069604635238647,
                  "warnings": []
                },
                {
                  "pixel": [
                    344.5982142857143,
                    206.71428571428572
                  ],
                  "depth": 0.8161360621452332,
                  "warnings": []
                },
                {
                  "pixel": [
                    341.0178571428571,
                    204.85714285714283
                  ],
                  "depth": 0.8249388337135315,
                  "warnings": []
                },
                {
                  "pixel": [
                    337.4375,
                    203
                  ],
                  "depth": 0.8342483639717102,
                  "warnings": []
                },
                {
                  "pixel": [
                    333.8571428571429,
                    201.14285714285714
                  ],
                  "depth": 0.8442845940589905,
                  "warnings": []
                },
                {
                  "pixel": [
                    330.2767857142857,
                    199.28571428571428
                  ],
                  "depth": 0.8544454574584961,
                  "warnings": []
                },
                {
                  "pixel": [
                    326.69642857142856,
                    197.42857142857144
                  ],
                  "depth": 0.8647703528404236,
                  "warnings": []
                },
                {
                  "pixel": [
                    323.11607142857144,
                    195.57142857142856
                  ],
                  "depth": 0.8697202801704407,
                  "warnings": []
                },
                {
                  "pixel": [
                    319.5357142857143,
                    193.71428571428572
                  ],
                  "depth": 0.8804643154144287,
                  "warnings": []
                },
                {
                  "pixel": [
                    315.9553571428571,
                    191.85714285714286
                  ],
                  "depth": 0.8913453221321106,
                  "warnings": []
                },
                {
                  "pixel": [
                    312.375,
                    190
                  ],
                  "depth": 0.9026355147361755,
                  "warnings": []
                },
                {
                  "pixel": [
                    308.7946428571429,
                    188.14285714285714
                  ],
                  "depth": 0.9139119982719421,
                  "warnings": []
                },
                {
                  "pixel": [
                    305.2142857142857,
                    186.28571428571428
                  ],
                  "depth": 0.9252014756202698,
                  "warnings": []
                },
                {
                  "pixel": [
                    301.63392857142856,
                    184.42857142857142
                  ],
                  "depth": 0.937045693397522,
                  "warnings": []
                },
                {
                  "pixel": [
                    298.05357142857144,
                    182.57142857142856
                  ],
                  "depth": 0.9426912665367126,
                  "warnings": []
                },
                {
                  "pixel": [
                    294.4732142857143,
                    180.71428571428572
                  ],
                  "depth": 0.9548681974411011,
                  "warnings": []
                },
                {
                  "pixel": [
                    290.89285714285717,
                    178.85714285714286
                  ],
                  "depth": 0.9671870470046997,
                  "warnings": []
                },
                {
                  "pixel": [
                    287.3125,
                    177
                  ],
                  "depth": 0.9798439145088196,
                  "warnings": []
                },
                {
                  "pixel": [
                    283.7321428571429,
                    175.14285714285714
                  ],
                  "depth": 0.9932024478912354,
                  "warnings": []
                },
                {
                  "pixel": [
                    280.1517857142857,
                    173.28571428571428
                  ],
                  "depth": 1.0066845417022705,
                  "warnings": []
                },
                {
                  "pixel": [
                    276.57142857142856,
                    171.42857142857142
                  ],
                  "depth": 1.0207078456878662,
                  "warnings": []
                },
                {
                  "pixel": [
                    272.99107142857144,
                    169.57142857142856
                  ],
                  "depth": 1.0273147821426392,
                  "warnings": []
                },
                {
                  "pixel": [
                    269.4107142857143,
                    167.71428571428572
                  ],
                  "depth": 1.0417511463165283,
                  "warnings": []
                },
                {
                  "pixel": [
                    265.83035714285717,
                    165.85714285714286
                  ],
                  "depth": 1.0572538375854492,
                  "warnings": []
                },
                {
                  "pixel": [
                    262.25,
                    164
                  ],
                  "depth": 1.0727169513702393,
                  "warnings": []
                },
                {
                  "pixel": [
                    258.6696428571429,
                    162.14285714285714
                  ],
                  "depth": 1.0890498161315918,
                  "warnings": []
                },
                {
                  "pixel": [
                    255.08928571428572,
                    160.28571428571428
                  ],
                  "depth": 1.105190634727478,
                  "warnings": []
                },
                {
                  "pixel": [
                    251.50892857142856,
                    158.42857142857142
                  ],
                  "depth": 1.1223012208938599,
                  "warnings": []
                },
                {
                  "pixel": [
                    247.92857142857144,
                    156.57142857142856
                  ],
                  "depth": 1.1305643320083618,
                  "warnings": []
                },
                {
                  "pixel": [
                    244.34821428571428,
                    154.71428571428572
                  ],
                  "depth": 1.1478757858276367,
                  "warnings": []
                },
                {
                  "pixel": [
                    240.76785714285717,
                    152.85714285714286
                  ],
                  "depth": 1.1662418842315674,
                  "warnings": []
                },
                {
                  "pixel": [
                    237.1875,
                    151
                  ],
                  "depth": 1.1851180791854858,
                  "warnings": []
                },
                {
                  "pixel": [
                    233.6071428571429,
                    149.14285714285714
                  ],
                  "depth": 1.2042089700698853,
                  "warnings": []
                },
                {
                  "pixel": [
                    230.02678571428572,
                    147.28571428571428
                  ],
                  "depth": 1.2235352993011475,
                  "warnings": []
                },
                {
                  "pixel": [
                    226.44642857142856,
                    145.42857142857142
                  ],
                  "depth": 1.244093418121338,
                  "warnings": []
                },
                {
                  "pixel": [
                    222.86607142857144,
                    143.57142857142856
                  ],
                  "depth": 1.2543609142303467,
                  "warnings": []
                },
                {
                  "pixel": [
                    219.28571428571428,
                    141.71428571428572
                  ],
                  "depth": 1.2764759063720703,
                  "warnings": []
                },
                {
                  "pixel": [
                    215.70535714285717,
                    139.85714285714286
                  ],
                  "depth": 1.2995259761810303,
                  "warnings": []
                },
                {
                  "pixel": [
                    212.125,
                    138
                  ],
                  "depth": 1.322535753250122,
                  "warnings": []
                },
                {
                  "pixel": [
                    208.5446428571429,
                    136.14285714285714
                  ],
                  "depth": 1.3471208810806274,
                  "warnings": []
                },
                {
                  "pixel": [
                    204.96428571428572,
                    134.28571428571428
                  ],
                  "depth": 1.3723642826080322,
                  "warnings": []
                },
                {
                  "pixel": [
                    201.38392857142856,
                    132.42857142857142
                  ],
                  "depth": 1.398107886314392,
                  "warnings": []
                },
                {
                  "pixel": [
                    197.80357142857144,
                    130.57142857142856
                  ],
                  "depth": 1.4113633632659912,
                  "warnings": []
                },
                {
                  "pixel": [
                    194.22321428571428,
                    128.7142857142857
                  ],
                  "depth": 1.438766598701477,
                  "warnings": []
                },
                {
                  "pixel": [
                    190.64285714285717,
                    126.85714285714286
                  ],
                  "depth": 1.4671088457107544,
                  "warnings": [
                    "adjacent_depth_jump"
                  ]
                },
                {
                  "pixel": [
                    187.0625,
                    125
                  ],
                  "depth": 1.1886518001556396,
                  "warnings": [
                    "inverse_depth_nonplanarity",
                    "adjacent_depth_jump",
                    "possible_depth_layers"
                  ]
                },
                {
                  "pixel": [
                    183.4821428571429,
                    123.14285714285714
                  ],
                  "depth": 1.1824588775634766,
                  "warnings": []
                },
                {
                  "pixel": [
                    179.90178571428572,
                    121.28571428571428
                  ],
                  "depth": 1.177356481552124,
                  "warnings": []
                },
                {
                  "pixel": [
                    176.32142857142856,
                    119.42857142857142
                  ],
                  "depth": 1.171544075012207,
                  "warnings": []
                },
                {
                  "pixel": [
                    172.74107142857144,
                    117.57142857142856
                  ],
                  "depth": 1.1667628288269043,
                  "warnings": []
                },
                {
                  "pixel": [
                    169.16071428571428,
                    115.7142857142857
                  ],
                  "depth": 1.1601734161376953,
                  "warnings": []
                },
                {
                  "pixel": [
                    165.58035714285717,
                    113.85714285714286
                  ],
                  "depth": 1.1553149223327637,
                  "warnings": []
                },
                {
                  "pixel": [
                    162,
                    112
                  ],
                  "depth": 1.1647224426269531,
                  "warnings": []
                }
              ],
              "semantic_surface_check": "agent_and_human_review_required"
            },
            "lifted": {
              "R0": {
                "pixel": [
                  563,
                  320
                ],
                "xyz": [
                  0.0957390488000043,
                  0.0344020545327988,
                  0.356336385011673
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 0.356336385011673,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    563,
                    320
                  ],
                  "requested_pixel": [
                    563,
                    320
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.0040429333764891795,
                  "inverse_plane_residual": 0.00021742945172618266,
                  "center_to_median_relative": 0,
                  "quantiles": {
                    "min": 0.35370975732803345,
                    "p10": 0.35375847220420836,
                    "median": 0.356336385011673,
                    "p90": 0.3591818571090698,
                    "max": 0.35920947790145874
                  },
                  "mad": 0.0014406442642211914,
                  "std": 0.0019229997073407458,
                  "patch_origin": [
                    561,
                    318
                  ],
                  "patch_bounds": [
                    561,
                    318,
                    566,
                    323
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      0.359152227640152,
                      0.3591702878475189,
                      0.35918956995010376,
                      0.3591943383216858,
                      0.35920947790145874
                    ],
                    [
                      0.3577173948287964,
                      0.35774528980255127,
                      0.35777702927589417,
                      0.35780465602874756,
                      0.3578377366065979
                    ],
                    [
                      0.356280118227005,
                      0.35630324482917786,
                      0.356336385011673,
                      0.3563869297504425,
                      0.3564455211162567
                    ],
                    [
                      0.3549860417842865,
                      0.35499510169029236,
                      0.35502660274505615,
                      0.35507190227508545,
                      0.35511985421180725
                    ],
                    [
                      0.35370975732803345,
                      0.35371658205986023,
                      0.35374173521995544,
                      0.35378357768058777,
                      0.3538303077220917
                    ]
                  ],
                  "horizontal_profile": [
                    0.356280118227005,
                    0.35630324482917786,
                    0.356336385011673,
                    0.3563869297504425,
                    0.3564455211162567
                  ],
                  "vertical_profile": [
                    0.35918956995010376,
                    0.35777702927589417,
                    0.356336385011673,
                    0.35502660274505615,
                    0.35374173521995544
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        562,
                        319
                      ],
                      "to": [
                        562,
                        320
                      ],
                      "depth_from": 0.35774528980255127,
                      "depth_to": 0.35630324482917786,
                      "absolute_jump": 0.001442044973373413,
                      "relative_jump": 0.0040472406420681666
                    },
                    {
                      "from": [
                        563,
                        319
                      ],
                      "to": [
                        563,
                        320
                      ],
                      "depth_from": 0.35777702927589417,
                      "depth_to": 0.356336385011673,
                      "absolute_jump": 0.0014406442642211914,
                      "relative_jump": 0.0040429333764891795
                    },
                    {
                      "from": [
                        561,
                        319
                      ],
                      "to": [
                        561,
                        320
                      ],
                      "depth_from": 0.3577173948287964,
                      "depth_to": 0.356280118227005,
                      "absolute_jump": 0.0014372766017913818,
                      "relative_jump": 0.004034119582489911
                    },
                    {
                      "from": [
                        561,
                        318
                      ],
                      "to": [
                        561,
                        319
                      ],
                      "depth_from": 0.359152227640152,
                      "depth_to": 0.3577173948287964,
                      "absolute_jump": 0.0014348328113555908,
                      "relative_jump": 0.004011079226500299
                    },
                    {
                      "from": [
                        562,
                        318
                      ],
                      "to": [
                        562,
                        319
                      ],
                      "depth_from": 0.3591702878475189,
                      "depth_to": 0.35774528980255127,
                      "absolute_jump": 0.0014249980449676514,
                      "relative_jump": 0.003983275491213718
                    },
                    {
                      "from": [
                        564,
                        319
                      ],
                      "to": [
                        564,
                        320
                      ],
                      "depth_from": 0.35780465602874756,
                      "depth_to": 0.3563869297504425,
                      "absolute_jump": 0.0014177262783050537,
                      "relative_jump": 0.003978053514189779
                    },
                    {
                      "from": [
                        563,
                        318
                      ],
                      "to": [
                        563,
                        319
                      ],
                      "depth_from": 0.35918956995010376,
                      "depth_to": 0.35777702927589417,
                      "absolute_jump": 0.0014125406742095947,
                      "relative_jump": 0.003948103311910324
                    },
                    {
                      "from": [
                        565,
                        319
                      ],
                      "to": [
                        565,
                        320
                      ],
                      "depth_from": 0.3578377366065979,
                      "depth_to": 0.3564455211162567,
                      "absolute_jump": 0.0013922154903411865,
                      "relative_jump": 0.003905829665025045
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 0.35370975732803345,
                      "max": 0.35920947790145874,
                      "median": 0.356336385011673,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              },
              "R1": {
                "pixel": [
                  162,
                  112
                ],
                "xyz": [
                  -0.386154108552117,
                  -0.2501720805545405,
                  1.1647224426269531
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 1.1647224426269531,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    162,
                    112
                  ],
                  "requested_pixel": [
                    162,
                    112
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.013580755287748138,
                  "inverse_plane_residual": 0.006556158218589553,
                  "center_to_median_relative": 0.00007093355000308606,
                  "quantiles": {
                    "min": 1.1468333005905151,
                    "p10": 1.1491650342941284,
                    "median": 1.1646398305892944,
                    "p90": 1.1972690582275392,
                    "max": 1.1977359056472778
                  },
                  "mad": 0.015816688537597656,
                  "std": 0.018350064293819808,
                  "patch_origin": [
                    160,
                    110
                  ],
                  "patch_bounds": [
                    160,
                    110,
                    165,
                    115
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      1.1969013214111328,
                      1.196942687034607,
                      1.1975657939910889,
                      1.1977359056472778,
                      1.1974866390228271
                    ],
                    [
                      1.1820842027664185,
                      1.1818480491638184,
                      1.1818444728851318,
                      1.1819496154785156,
                      1.181660532951355
                    ],
                    [
                      1.1646398305892944,
                      1.164866328239441,
                      1.1647224426269531,
                      1.1646243333816528,
                      1.1642173528671265
                    ],
                    [
                      1.1488231420516968,
                      1.1496778726577759,
                      1.1509186029434204,
                      1.1520932912826538,
                      1.1535532474517822
                    ],
                    [
                      1.1468333005905151,
                      1.1484483480453491,
                      1.150194764137268,
                      1.1513099670410156,
                      1.1526323556900024
                    ]
                  ],
                  "horizontal_profile": [
                    1.1646398305892944,
                    1.164866328239441,
                    1.1647224426269531,
                    1.1646243333816528,
                    1.1642173528671265
                  ],
                  "vertical_profile": [
                    1.1975657939910889,
                    1.1818444728851318,
                    1.1647224426269531,
                    1.1509186029434204,
                    1.150194764137268
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        164,
                        111
                      ],
                      "to": [
                        164,
                        112
                      ],
                      "depth_from": 1.181660532951355,
                      "depth_to": 1.1642173528671265,
                      "absolute_jump": 0.017443180084228516,
                      "relative_jump": 0.01498275218220298
                    },
                    {
                      "from": [
                        160,
                        111
                      ],
                      "to": [
                        160,
                        112
                      ],
                      "depth_from": 1.1820842027664185,
                      "depth_to": 1.1646398305892944,
                      "absolute_jump": 0.017444372177124023,
                      "relative_jump": 0.014978340701517457
                    },
                    {
                      "from": [
                        163,
                        111
                      ],
                      "to": [
                        163,
                        112
                      ],
                      "depth_from": 1.1819496154785156,
                      "depth_to": 1.1646243333816528,
                      "absolute_jump": 0.017325282096862793,
                      "relative_jump": 0.014876283794068055
                    },
                    {
                      "from": [
                        162,
                        111
                      ],
                      "to": [
                        162,
                        112
                      ],
                      "depth_from": 1.1818444728851318,
                      "depth_to": 1.1647224426269531,
                      "absolute_jump": 0.01712203025817871,
                      "relative_jump": 0.014700524031769425
                    },
                    {
                      "from": [
                        161,
                        111
                      ],
                      "to": [
                        161,
                        112
                      ],
                      "depth_from": 1.1818480491638184,
                      "depth_to": 1.164866328239441,
                      "absolute_jump": 0.01698172092437744,
                      "relative_jump": 0.014578257189426468
                    },
                    {
                      "from": [
                        160,
                        112
                      ],
                      "to": [
                        160,
                        113
                      ],
                      "depth_from": 1.1646398305892944,
                      "depth_to": 1.1488231420516968,
                      "absolute_jump": 0.015816688537597656,
                      "relative_jump": 0.013767731479843316
                    },
                    {
                      "from": [
                        164,
                        110
                      ],
                      "to": [
                        164,
                        111
                      ],
                      "depth_from": 1.1974866390228271,
                      "depth_to": 1.181660532951355,
                      "absolute_jump": 0.015826106071472168,
                      "relative_jump": 0.013393107098148022
                    },
                    {
                      "from": [
                        163,
                        110
                      ],
                      "to": [
                        163,
                        111
                      ],
                      "depth_from": 1.1977359056472778,
                      "depth_to": 1.1819496154785156,
                      "absolute_jump": 0.015786290168762207,
                      "relative_jump": 0.013356144764572798
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 1.1468333005905151,
                      "max": 1.1977359056472778,
                      "median": 1.1646398305892944,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              }
            },
            "warnings": [],
            "constructible": true
          },
          "note": "Use the red-blue top-center distance as the reference length.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ],
            "candidate_A": [
              71,
              426
            ],
            "candidate_B": [
              154.99547166,
              339.00079151
            ],
            "R0": [
              563,
              320
            ],
            "R1": [
              162,
              112
            ]
          },
          "lines": {
            "candidate axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ],
            "reference": [
              [
                563,
                320
              ],
              [
                162,
                112
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "preview_edit",
          "seq": 22,
          "ok": true,
          "args": {
            "id": "yellow_move",
            "kind": "move",
            "mode": "ruler",
            "object_id": "yellow_cube",
            "reference_id": "red_blue",
            "A": [
              71,
              426
            ],
            "B": [
              154.99547166,
              339.00079151
            ],
            "P": [
              100,
              266
            ],
            "M": [
              105,
              310
            ],
            "length_ratio": "0.3565855887347109",
            "anchor_fraction": 0,
            "description": "Translate yellow cube using corresponding top-face centers: displacement equals (red_top + blue_top)/2 - yellow_top.",
            "edit_prompt": "Move the yellow cube along the indicated displacement so its center is halfway between the red and blue cube centers, keeping it resting on the table. Preserve its size and orientation, and leave the red cube, blue cube, table, and background unchanged."
          },
          "result": {
            "id": "yellow_move",
            "object_id": "yellow_cube",
            "kind": "move",
            "mode": "ruler",
            "description": "Translate yellow cube using corresponding top-face centers: displacement equals (red_top + blue_top)/2 - yellow_top.",
            "ruler": {
              "controls": {
                "A": [
                  71,
                  426
                ],
                "B": [
                  154.99547166,
                  339.00079151
                ],
                "P": [
                  100,
                  266
                ],
                "R0": [
                  563,
                  320
                ],
                "R1": [
                  162,
                  112
                ]
              },
              "anchor_fraction": 0,
              "target_length_ratio_d": 0.3565855887347109,
              "reference_length": 0.9832046946644827,
              "length": 0.3505966248936662,
              "direction": [
                0.10794996675499689,
                -0.32705621931712026,
                0.9388189570324977
              ],
              "endpoints": [
                [
                  -0.18305442387791376,
                  0.00677979363180614,
                  0.4313826560974121
                ],
                [
                  -0.14520752987622837,
                  -0.1078850130112589,
                  0.7605294138191976
                ]
              ],
              "midpoint": [
                -0.16413097687707107,
                -0.05055260968972638,
                0.5959560349583048
              ],
              "target_pixels": [
                [
                  100,
                  266
                ],
                [
                  255.94172519366205,
                  160.72787740691942
                ]
              ],
              "lifted": {
                "R0": {
                  "pixel": [
                    563,
                    320
                  ],
                  "xyz": [
                    0.0957390488000043,
                    0.0344020545327988,
                    0.356336385011673
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 0.356336385011673,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      563,
                      320
                    ],
                    "requested_pixel": [
                      563,
                      320
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.0040429333764891795,
                    "inverse_plane_residual": 0.00021742945172618266,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 0.35370975732803345,
                      "p10": 0.35375847220420836,
                      "median": 0.356336385011673,
                      "p90": 0.3591818571090698,
                      "max": 0.35920947790145874
                    },
                    "mad": 0.0014406442642211914,
                    "std": 0.0019229997073407458,
                    "patch_origin": [
                      561,
                      318
                    ],
                    "patch_bounds": [
                      561,
                      318,
                      566,
                      323
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        0.359152227640152,
                        0.3591702878475189,
                        0.35918956995010376,
                        0.3591943383216858,
                        0.35920947790145874
                      ],
                      [
                        0.3577173948287964,
                        0.35774528980255127,
                        0.35777702927589417,
                        0.35780465602874756,
                        0.3578377366065979
                      ],
                      [
                        0.356280118227005,
                        0.35630324482917786,
                        0.356336385011673,
                        0.3563869297504425,
                        0.3564455211162567
                      ],
                      [
                        0.3549860417842865,
                        0.35499510169029236,
                        0.35502660274505615,
                        0.35507190227508545,
                        0.35511985421180725
                      ],
                      [
                        0.35370975732803345,
                        0.35371658205986023,
                        0.35374173521995544,
                        0.35378357768058777,
                        0.3538303077220917
                      ]
                    ],
                    "horizontal_profile": [
                      0.356280118227005,
                      0.35630324482917786,
                      0.356336385011673,
                      0.3563869297504425,
                      0.3564455211162567
                    ],
                    "vertical_profile": [
                      0.35918956995010376,
                      0.35777702927589417,
                      0.356336385011673,
                      0.35502660274505615,
                      0.35374173521995544
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          562,
                          319
                        ],
                        "to": [
                          562,
                          320
                        ],
                        "depth_from": 0.35774528980255127,
                        "depth_to": 0.35630324482917786,
                        "absolute_jump": 0.001442044973373413,
                        "relative_jump": 0.0040472406420681666
                      },
                      {
                        "from": [
                          563,
                          319
                        ],
                        "to": [
                          563,
                          320
                        ],
                        "depth_from": 0.35777702927589417,
                        "depth_to": 0.356336385011673,
                        "absolute_jump": 0.0014406442642211914,
                        "relative_jump": 0.0040429333764891795
                      },
                      {
                        "from": [
                          561,
                          319
                        ],
                        "to": [
                          561,
                          320
                        ],
                        "depth_from": 0.3577173948287964,
                        "depth_to": 0.356280118227005,
                        "absolute_jump": 0.0014372766017913818,
                        "relative_jump": 0.004034119582489911
                      },
                      {
                        "from": [
                          561,
                          318
                        ],
                        "to": [
                          561,
                          319
                        ],
                        "depth_from": 0.359152227640152,
                        "depth_to": 0.3577173948287964,
                        "absolute_jump": 0.0014348328113555908,
                        "relative_jump": 0.004011079226500299
                      },
                      {
                        "from": [
                          562,
                          318
                        ],
                        "to": [
                          562,
                          319
                        ],
                        "depth_from": 0.3591702878475189,
                        "depth_to": 0.35774528980255127,
                        "absolute_jump": 0.0014249980449676514,
                        "relative_jump": 0.003983275491213718
                      },
                      {
                        "from": [
                          564,
                          319
                        ],
                        "to": [
                          564,
                          320
                        ],
                        "depth_from": 0.35780465602874756,
                        "depth_to": 0.3563869297504425,
                        "absolute_jump": 0.0014177262783050537,
                        "relative_jump": 0.003978053514189779
                      },
                      {
                        "from": [
                          563,
                          318
                        ],
                        "to": [
                          563,
                          319
                        ],
                        "depth_from": 0.35918956995010376,
                        "depth_to": 0.35777702927589417,
                        "absolute_jump": 0.0014125406742095947,
                        "relative_jump": 0.003948103311910324
                      },
                      {
                        "from": [
                          565,
                          319
                        ],
                        "to": [
                          565,
                          320
                        ],
                        "depth_from": 0.3578377366065979,
                        "depth_to": 0.3564455211162567,
                        "absolute_jump": 0.0013922154903411865,
                        "relative_jump": 0.003905829665025045
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 0.35370975732803345,
                        "max": 0.35920947790145874,
                        "median": 0.356336385011673,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "R1": {
                  "pixel": [
                    162,
                    112
                  ],
                  "xyz": [
                    -0.386154108552117,
                    -0.2501720805545405,
                    1.1647224426269531
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 1.1647224426269531,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      162,
                      112
                    ],
                    "requested_pixel": [
                      162,
                      112
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.013580755287748138,
                    "inverse_plane_residual": 0.006556158218589553,
                    "center_to_median_relative": 0.00007093355000308606,
                    "quantiles": {
                      "min": 1.1468333005905151,
                      "p10": 1.1491650342941284,
                      "median": 1.1646398305892944,
                      "p90": 1.1972690582275392,
                      "max": 1.1977359056472778
                    },
                    "mad": 0.015816688537597656,
                    "std": 0.018350064293819808,
                    "patch_origin": [
                      160,
                      110
                    ],
                    "patch_bounds": [
                      160,
                      110,
                      165,
                      115
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        1.1969013214111328,
                        1.196942687034607,
                        1.1975657939910889,
                        1.1977359056472778,
                        1.1974866390228271
                      ],
                      [
                        1.1820842027664185,
                        1.1818480491638184,
                        1.1818444728851318,
                        1.1819496154785156,
                        1.181660532951355
                      ],
                      [
                        1.1646398305892944,
                        1.164866328239441,
                        1.1647224426269531,
                        1.1646243333816528,
                        1.1642173528671265
                      ],
                      [
                        1.1488231420516968,
                        1.1496778726577759,
                        1.1509186029434204,
                        1.1520932912826538,
                        1.1535532474517822
                      ],
                      [
                        1.1468333005905151,
                        1.1484483480453491,
                        1.150194764137268,
                        1.1513099670410156,
                        1.1526323556900024
                      ]
                    ],
                    "horizontal_profile": [
                      1.1646398305892944,
                      1.164866328239441,
                      1.1647224426269531,
                      1.1646243333816528,
                      1.1642173528671265
                    ],
                    "vertical_profile": [
                      1.1975657939910889,
                      1.1818444728851318,
                      1.1647224426269531,
                      1.1509186029434204,
                      1.150194764137268
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          164,
                          111
                        ],
                        "to": [
                          164,
                          112
                        ],
                        "depth_from": 1.181660532951355,
                        "depth_to": 1.1642173528671265,
                        "absolute_jump": 0.017443180084228516,
                        "relative_jump": 0.01498275218220298
                      },
                      {
                        "from": [
                          160,
                          111
                        ],
                        "to": [
                          160,
                          112
                        ],
                        "depth_from": 1.1820842027664185,
                        "depth_to": 1.1646398305892944,
                        "absolute_jump": 0.017444372177124023,
                        "relative_jump": 0.014978340701517457
                      },
                      {
                        "from": [
                          163,
                          111
                        ],
                        "to": [
                          163,
                          112
                        ],
                        "depth_from": 1.1819496154785156,
                        "depth_to": 1.1646243333816528,
                        "absolute_jump": 0.017325282096862793,
                        "relative_jump": 0.014876283794068055
                      },
                      {
                        "from": [
                          162,
                          111
                        ],
                        "to": [
                          162,
                          112
                        ],
                        "depth_from": 1.1818444728851318,
                        "depth_to": 1.1647224426269531,
                        "absolute_jump": 0.01712203025817871,
                        "relative_jump": 0.014700524031769425
                      },
                      {
                        "from": [
                          161,
                          111
                        ],
                        "to": [
                          161,
                          112
                        ],
                        "depth_from": 1.1818480491638184,
                        "depth_to": 1.164866328239441,
                        "absolute_jump": 0.01698172092437744,
                        "relative_jump": 0.014578257189426468
                      },
                      {
                        "from": [
                          160,
                          112
                        ],
                        "to": [
                          160,
                          113
                        ],
                        "depth_from": 1.1646398305892944,
                        "depth_to": 1.1488231420516968,
                        "absolute_jump": 0.015816688537597656,
                        "relative_jump": 0.013767731479843316
                      },
                      {
                        "from": [
                          164,
                          110
                        ],
                        "to": [
                          164,
                          111
                        ],
                        "depth_from": 1.1974866390228271,
                        "depth_to": 1.181660532951355,
                        "absolute_jump": 0.015826106071472168,
                        "relative_jump": 0.013393107098148022
                      },
                      {
                        "from": [
                          163,
                          110
                        ],
                        "to": [
                          163,
                          111
                        ],
                        "depth_from": 1.1977359056472778,
                        "depth_to": 1.1819496154785156,
                        "absolute_jump": 0.015786290168762207,
                        "relative_jump": 0.013356144764572798
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 1.1468333005905151,
                        "max": 1.1977359056472778,
                        "median": 1.1646398305892944,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "A": {
                  "pixel": [
                    71,
                    426
                  ],
                  "xyz": [
                    -0.1634033795895346,
                    0.08915288594024787,
                    0.349338561296463
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 0.349338561296463,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      71,
                      426
                    ],
                    "requested_pixel": [
                      71,
                      426
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.0027257626500647465,
                    "inverse_plane_residual": 0.00008718043643020205,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 0.3474774658679962,
                      "p10": 0.34748866558074953,
                      "median": 0.349338561296463,
                      "p90": 0.35121798515319824,
                      "max": 0.35127875208854675
                    },
                    "mad": 0.0009522140026092529,
                    "std": 0.001327539206879403,
                    "patch_origin": [
                      69,
                      424
                    ],
                    "patch_bounds": [
                      69,
                      424,
                      74,
                      429
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        0.35120144486427307,
                        0.35121798515319824,
                        0.35121798515319824,
                        0.3512413203716278,
                        0.35127875208854675
                      ],
                      [
                        0.3502802848815918,
                        0.3502868711948395,
                        0.35029077529907227,
                        0.3503066301345825,
                        0.35034218430519104
                      ],
                      [
                        0.34932366013526917,
                        0.3493359386920929,
                        0.349338561296463,
                        0.34935131669044495,
                        0.34938082098960876
                      ],
                      [
                        0.3483888506889343,
                        0.348390132188797,
                        0.3483876883983612,
                        0.34839728474617004,
                        0.34843191504478455
                      ],
                      [
                        0.34748756885528564,
                        0.3474791646003723,
                        0.3474774658679962,
                        0.3474903106689453,
                        0.3475140929222107
                      ]
                    ],
                    "horizontal_profile": [
                      0.34932366013526917,
                      0.3493359386920929,
                      0.349338561296463,
                      0.34935131669044495,
                      0.34938082098960876
                    ],
                    "vertical_profile": [
                      0.35121798515319824,
                      0.35029077529907227,
                      0.349338561296463,
                      0.3483876883983612,
                      0.3474774658679962
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          73,
                          425
                        ],
                        "to": [
                          73,
                          426
                        ],
                        "depth_from": 0.35034218430519104,
                        "depth_to": 0.34938082098960876,
                        "absolute_jump": 0.0009613633155822754,
                        "relative_jump": 0.0027516201743966596
                      },
                      {
                        "from": [
                          69,
                          425
                        ],
                        "to": [
                          69,
                          426
                        ],
                        "depth_from": 0.3502802848815918,
                        "depth_to": 0.34932366013526917,
                        "absolute_jump": 0.0009566247463226318,
                        "relative_jump": 0.0027385054477907294
                      },
                      {
                        "from": [
                          72,
                          426
                        ],
                        "to": [
                          72,
                          427
                        ],
                        "depth_from": 0.34935131669044495,
                        "depth_to": 0.34839728474617004,
                        "absolute_jump": 0.0009540319442749023,
                        "relative_jump": 0.0027383449471197123
                      },
                      {
                        "from": [
                          72,
                          425
                        ],
                        "to": [
                          72,
                          426
                        ],
                        "depth_from": 0.3503066301345825,
                        "depth_to": 0.34935131669044495,
                        "absolute_jump": 0.0009553134441375732,
                        "relative_jump": 0.0027345351183664275
                      },
                      {
                        "from": [
                          71,
                          426
                        ],
                        "to": [
                          71,
                          427
                        ],
                        "depth_from": 0.349338561296463,
                        "depth_to": 0.3483876883983612,
                        "absolute_jump": 0.0009508728981018066,
                        "relative_jump": 0.0027293527577660504
                      },
                      {
                        "from": [
                          71,
                          425
                        ],
                        "to": [
                          71,
                          426
                        ],
                        "depth_from": 0.35029077529907227,
                        "depth_to": 0.349338561296463,
                        "absolute_jump": 0.0009522140026092529,
                        "relative_jump": 0.0027257626500647465
                      },
                      {
                        "from": [
                          73,
                          426
                        ],
                        "to": [
                          73,
                          427
                        ],
                        "depth_from": 0.34938082098960876,
                        "depth_to": 0.34843191504478455,
                        "absolute_jump": 0.0009489059448242188,
                        "relative_jump": 0.002723361161397211
                      },
                      {
                        "from": [
                          70,
                          425
                        ],
                        "to": [
                          70,
                          426
                        ],
                        "depth_from": 0.3502868711948395,
                        "depth_to": 0.3493359386920929,
                        "absolute_jump": 0.000950932502746582,
                        "relative_jump": 0.002722114725175014
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 0.3474774658679962,
                        "max": 0.35127875208854675,
                        "median": 0.349338561296463,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "B": {
                  "pixel": [
                    154.99547166,
                    339.00079151
                  ],
                  "xyz": [
                    -0.1523529058584475,
                    0.05567324468797107,
                    0.4454422891139984
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 0.4454422891139984,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      155,
                      339
                    ],
                    "requested_pixel": [
                      154.99547166,
                      339.00079151
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.001165418430979751,
                    "inverse_plane_residual": 0.0002554012224382059,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 0.44430896639823914,
                      "p10": 0.4446582019329071,
                      "median": 0.4454422891139984,
                      "p90": 0.44621869921684265,
                      "max": 0.4465395212173462
                    },
                    "mad": 0.0005191266536712646,
                    "std": 0.0006202401330400058,
                    "patch_origin": [
                      153,
                      337
                    ],
                    "patch_bounds": [
                      153,
                      337,
                      158,
                      342
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        0.44430896639823914,
                        0.4447205364704132,
                        0.44514530897140503,
                        0.44562554359436035,
                        0.4460980296134949
                      ],
                      [
                        0.44443219900131226,
                        0.4448537230491638,
                        0.4452756643295288,
                        0.4456988275051117,
                        0.4461374282836914
                      ],
                      [
                        0.4446166455745697,
                        0.44503459334373474,
                        0.4454422891139984,
                        0.4458156228065491,
                        0.4462728798389435
                      ],
                      [
                        0.4447827637195587,
                        0.44519051909446716,
                        0.44561827182769775,
                        0.4459614157676697,
                        0.4463571310043335
                      ],
                      [
                        0.4449509382247925,
                        0.44536077976226807,
                        0.44578397274017334,
                        0.446102112531662,
                        0.4465395212173462
                      ]
                    ],
                    "horizontal_profile": [
                      0.4446166455745697,
                      0.44503459334373474,
                      0.4454422891139984,
                      0.4458156228065491,
                      0.4462728798389435
                    ],
                    "vertical_profile": [
                      0.44514530897140503,
                      0.4452756643295288,
                      0.4454422891139984,
                      0.44561827182769775,
                      0.44578397274017334
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          155,
                          337
                        ],
                        "to": [
                          156,
                          337
                        ],
                        "depth_from": 0.44514530897140503,
                        "depth_to": 0.44562554359436035,
                        "absolute_jump": 0.00048023462295532227,
                        "relative_jump": 0.0010788266511557718
                      },
                      {
                        "from": [
                          156,
                          337
                        ],
                        "to": [
                          157,
                          337
                        ],
                        "depth_from": 0.44562554359436035,
                        "depth_to": 0.4460980296134949,
                        "absolute_jump": 0.0004724860191345215,
                        "relative_jump": 0.0010602758884140885
                      },
                      {
                        "from": [
                          156,
                          339
                        ],
                        "to": [
                          157,
                          339
                        ],
                        "depth_from": 0.4458156228065491,
                        "depth_to": 0.4462728798389435,
                        "absolute_jump": 0.0004572570323944092,
                        "relative_jump": 0.001025663994267031
                      },
                      {
                        "from": [
                          156,
                          338
                        ],
                        "to": [
                          157,
                          338
                        ],
                        "depth_from": 0.4456988275051117,
                        "depth_to": 0.4461374282836914,
                        "absolute_jump": 0.0004386007785797119,
                        "relative_jump": 0.00098407433789958
                      },
                      {
                        "from": [
                          156,
                          341
                        ],
                        "to": [
                          157,
                          341
                        ],
                        "depth_from": 0.446102112531662,
                        "depth_to": 0.4465395212173462,
                        "absolute_jump": 0.0004374086856842041,
                        "relative_jump": 0.000980512473258371
                      },
                      {
                        "from": [
                          154,
                          340
                        ],
                        "to": [
                          155,
                          340
                        ],
                        "depth_from": 0.44519051909446716,
                        "depth_to": 0.44561827182769775,
                        "absolute_jump": 0.0004277527332305908,
                        "relative_jump": 0.0009608307339982321
                      },
                      {
                        "from": [
                          154,
                          337
                        ],
                        "to": [
                          155,
                          337
                        ],
                        "depth_from": 0.4447205364704132,
                        "depth_to": 0.44514530897140503,
                        "absolute_jump": 0.0004247725009918213,
                        "relative_jump": 0.0009551447845496133
                      },
                      {
                        "from": [
                          155,
                          338
                        ],
                        "to": [
                          156,
                          338
                        ],
                        "depth_from": 0.4452756643295288,
                        "depth_to": 0.4456988275051117,
                        "absolute_jump": 0.00042316317558288574,
                        "relative_jump": 0.0009503397770908077
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 0.44430896639823914,
                        "max": 0.4465395212173462,
                        "median": 0.4454422891139984,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "P": {
                  "pixel": [
                    100,
                    266
                  ],
                  "xyz": [
                    -0.18305442387791376,
                    0.00677979363180614,
                    0.4313826560974121
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 0.4313826560974121,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      100,
                      266
                    ],
                    "requested_pixel": [
                      100,
                      266
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.004111904827700555,
                    "inverse_plane_residual": 0.0001229701054853767,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 0.4278786778450012,
                      "p10": 0.42796218395233154,
                      "median": 0.4313826560974121,
                      "p90": 0.43490599393844603,
                      "max": 0.43504977226257324
                    },
                    "mad": 0.0017738044261932373,
                    "std": 0.0024621207859594784,
                    "patch_origin": [
                      98,
                      264
                    ],
                    "patch_bounds": [
                      98,
                      264,
                      103,
                      269
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        0.43479716777801514,
                        0.4348774552345276,
                        0.43492501974105835,
                        0.4350156784057617,
                        0.43504977226257324
                      ],
                      [
                        0.43301719427108765,
                        0.4330795705318451,
                        0.4331332743167877,
                        0.43319636583328247,
                        0.43325209617614746
                      ],
                      [
                        0.4312707185745239,
                        0.43133535981178284,
                        0.4313826560974121,
                        0.43142661452293396,
                        0.4314807653427124
                      ],
                      [
                        0.42960885167121887,
                        0.42965784668922424,
                        0.42966336011886597,
                        0.4296984076499939,
                        0.42975518107414246
                      ],
                      [
                        0.4278786778450012,
                        0.4279417395591736,
                        0.42793962359428406,
                        0.4279928505420685,
                        0.4280568063259125
                      ]
                    ],
                    "horizontal_profile": [
                      0.4312707185745239,
                      0.43133535981178284,
                      0.4313826560974121,
                      0.43142661452293396,
                      0.4314807653427124
                    ],
                    "vertical_profile": [
                      0.43492501974105835,
                      0.4331332743167877,
                      0.4313826560974121,
                      0.42966336011886597,
                      0.42793962359428406
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          101,
                          264
                        ],
                        "to": [
                          101,
                          265
                        ],
                        "depth_from": 0.4350156784057617,
                        "depth_to": 0.43319636583328247,
                        "absolute_jump": 0.001819312572479248,
                        "relative_jump": 0.004199741078112873
                      },
                      {
                        "from": [
                          99,
                          264
                        ],
                        "to": [
                          99,
                          265
                        ],
                        "depth_from": 0.4348774552345276,
                        "depth_to": 0.4330795705318451,
                        "absolute_jump": 0.0017978847026824951,
                        "relative_jump": 0.00415139578270708
                      },
                      {
                        "from": [
                          102,
                          264
                        ],
                        "to": [
                          102,
                          265
                        ],
                        "depth_from": 0.43504977226257324,
                        "depth_to": 0.43325209617614746,
                        "absolute_jump": 0.0017976760864257812,
                        "relative_jump": 0.004149261139858165
                      },
                      {
                        "from": [
                          100,
                          264
                        ],
                        "to": [
                          100,
                          265
                        ],
                        "depth_from": 0.43492501974105835,
                        "depth_to": 0.4331332743167877,
                        "absolute_jump": 0.0017917454242706299,
                        "relative_jump": 0.0041367069456782765
                      },
                      {
                        "from": [
                          98,
                          264
                        ],
                        "to": [
                          98,
                          265
                        ],
                        "depth_from": 0.43479716777801514,
                        "depth_to": 0.43301719427108765,
                        "absolute_jump": 0.0017799735069274902,
                        "relative_jump": 0.004110630086927101
                      },
                      {
                        "from": [
                          102,
                          265
                        ],
                        "to": [
                          102,
                          266
                        ],
                        "depth_from": 0.43325209617614746,
                        "depth_to": 0.4314807653427124,
                        "absolute_jump": 0.0017713308334350586,
                        "relative_jump": 0.004105237071293648
                      },
                      {
                        "from": [
                          101,
                          265
                        ],
                        "to": [
                          101,
                          266
                        ],
                        "depth_from": 0.43319636583328247,
                        "depth_to": 0.43142661452293396,
                        "absolute_jump": 0.0017697513103485107,
                        "relative_jump": 0.0041020911802241945
                      },
                      {
                        "from": [
                          100,
                          265
                        ],
                        "to": [
                          100,
                          266
                        ],
                        "depth_from": 0.4331332743167877,
                        "depth_to": 0.4313826560974121,
                        "absolute_jump": 0.0017506182193756104,
                        "relative_jump": 0.004058156243955012
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 0.4278786778450012,
                        "max": 0.43504977226257324,
                        "median": 0.4313826560974121,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                }
              },
              "segment_quality": {
                "reference": {
                  "sample_count": 113,
                  "valid_sample_count": 113,
                  "relative_line_residual": 0.1359091995911236,
                  "quality_is_advisory": true,
                  "warnings": [
                    {
                      "code": "segment_noncollinearity",
                      "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                      "severity": "warning",
                      "relative_line_residual": 0.1359091995911236
                    }
                  ],
                  "profile": [
                    {
                      "pixel": [
                        563,
                        320
                      ],
                      "depth": 0.356336385011673,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        559.4196428571429,
                        318.14285714285717
                      ],
                      "depth": 0.3591764569282532,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        555.8392857142857,
                        316.2857142857143
                      ],
                      "depth": 0.3618602156639099,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        552.2589285714286,
                        314.42857142857144
                      ],
                      "depth": 0.364643931388855,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        548.6785714285714,
                        312.57142857142856
                      ],
                      "depth": 0.3660161793231964,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        545.0982142857143,
                        310.7142857142857
                      ],
                      "depth": 0.36880940198898315,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        541.5178571428571,
                        308.85714285714283
                      ],
                      "depth": 0.37173697352409363,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        537.9375,
                        307
                      ],
                      "depth": 0.3746853768825531,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        534.3571428571429,
                        305.14285714285717
                      ],
                      "depth": 0.3776303827762604,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        530.7767857142857,
                        303.2857142857143
                      ],
                      "depth": 0.3810792565345764,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        527.1964285714286,
                        301.42857142857144
                      ],
                      "depth": 0.5304481387138367,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        523.6160714285714,
                        299.57142857142856
                      ],
                      "depth": 0.5320485830307007,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        520.0357142857143,
                        297.7142857142857
                      ],
                      "depth": 0.5362894535064697,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        516.4553571428571,
                        295.85714285714283
                      ],
                      "depth": 0.5405137538909912,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        512.875,
                        294
                      ],
                      "depth": 0.5448356866836548,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        509.2946428571429,
                        292.14285714285717
                      ],
                      "depth": 0.549185574054718,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        505.7142857142857,
                        290.2857142857143
                      ],
                      "depth": 0.553571879863739,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        502.13392857142856,
                        288.42857142857144
                      ],
                      "depth": 0.5579748749732971,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        498.55357142857144,
                        286.57142857142856
                      ],
                      "depth": 0.560188889503479,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        494.9732142857143,
                        284.7142857142857
                      ],
                      "depth": 0.5648614764213562,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        491.3928571428571,
                        282.85714285714283
                      ],
                      "depth": 0.5694237947463989,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        487.8125,
                        281
                      ],
                      "depth": 0.5740290880203247,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        484.2321428571429,
                        279.1428571428571
                      ],
                      "depth": 0.5788483619689941,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        480.6517857142857,
                        277.2857142857143
                      ],
                      "depth": 0.5836402177810669,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        477.07142857142856,
                        275.42857142857144
                      ],
                      "depth": 0.5884751081466675,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        473.49107142857144,
                        273.57142857142856
                      ],
                      "depth": 0.5909132957458496,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        469.9107142857143,
                        271.7142857142857
                      ],
                      "depth": 0.5960248708724976,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        466.3303571428571,
                        269.85714285714283
                      ],
                      "depth": 0.6010591387748718,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        462.75,
                        268
                      ],
                      "depth": 0.6063023209571838,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        459.1696428571429,
                        266.1428571428571
                      ],
                      "depth": 0.6113970279693604,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        455.5892857142857,
                        264.2857142857143
                      ],
                      "depth": 0.6168550252914429,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        452.00892857142856,
                        262.42857142857144
                      ],
                      "depth": 0.6221745014190674,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        448.42857142857144,
                        260.57142857142856
                      ],
                      "depth": 0.6248010396957397,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        444.8482142857143,
                        258.7142857142857
                      ],
                      "depth": 0.6304515600204468,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        441.2678571428571,
                        256.85714285714283
                      ],
                      "depth": 0.6361008286476135,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        437.6875,
                        255
                      ],
                      "depth": 0.641897439956665,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        434.1071428571429,
                        253.14285714285714
                      ],
                      "depth": 0.6477294564247131,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        430.5267857142857,
                        251.28571428571428
                      ],
                      "depth": 0.6538459658622742,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        426.94642857142856,
                        249.42857142857144
                      ],
                      "depth": 0.6599735617637634,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        423.36607142857144,
                        247.57142857142856
                      ],
                      "depth": 0.6629453301429749,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        419.7857142857143,
                        245.71428571428572
                      ],
                      "depth": 0.6692531704902649,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        416.2053571428571,
                        243.85714285714286
                      ],
                      "depth": 0.6754248142242432,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        412.625,
                        242
                      ],
                      "depth": 0.6818180084228516,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        409.0446428571429,
                        240.14285714285714
                      ],
                      "depth": 0.6884170770645142,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        405.4642857142857,
                        238.28571428571428
                      ],
                      "depth": 0.6949813365936279,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        401.88392857142856,
                        236.42857142857144
                      ],
                      "depth": 0.7019162178039551,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        398.30357142857144,
                        234.57142857142856
                      ],
                      "depth": 0.7052809596061707,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        394.7232142857143,
                        232.71428571428572
                      ],
                      "depth": 0.7123309373855591,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        391.1428571428571,
                        230.85714285714286
                      ],
                      "depth": 0.719597339630127,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        387.5625,
                        229
                      ],
                      "depth": 0.7268469929695129,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        383.9821428571429,
                        227.14285714285714
                      ],
                      "depth": 0.7340437173843384,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        380.4017857142857,
                        225.28571428571428
                      ],
                      "depth": 0.7416660785675049,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        376.82142857142856,
                        223.42857142857144
                      ],
                      "depth": 0.7495741248130798,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        373.24107142857144,
                        221.57142857142856
                      ],
                      "depth": 0.7534343004226685,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        369.6607142857143,
                        219.71428571428572
                      ],
                      "depth": 0.7612517476081848,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        366.0803571428571,
                        217.85714285714283
                      ],
                      "depth": 0.7692223787307739,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        362.5,
                        216
                      ],
                      "depth": 0.7772825360298157,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        358.9196428571429,
                        214.14285714285714
                      ],
                      "depth": 0.7854738831520081,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        355.3392857142857,
                        212.28571428571428
                      ],
                      "depth": 0.7940477728843689,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        351.75892857142856,
                        210.42857142857144
                      ],
                      "depth": 0.8026503324508667,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        348.17857142857144,
                        208.57142857142856
                      ],
                      "depth": 0.8069604635238647,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        344.5982142857143,
                        206.71428571428572
                      ],
                      "depth": 0.8161360621452332,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        341.0178571428571,
                        204.85714285714283
                      ],
                      "depth": 0.8249388337135315,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        337.4375,
                        203
                      ],
                      "depth": 0.8342483639717102,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        333.8571428571429,
                        201.14285714285714
                      ],
                      "depth": 0.8442845940589905,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        330.2767857142857,
                        199.28571428571428
                      ],
                      "depth": 0.8544454574584961,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        326.69642857142856,
                        197.42857142857144
                      ],
                      "depth": 0.8647703528404236,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        323.11607142857144,
                        195.57142857142856
                      ],
                      "depth": 0.8697202801704407,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        319.5357142857143,
                        193.71428571428572
                      ],
                      "depth": 0.8804643154144287,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        315.9553571428571,
                        191.85714285714286
                      ],
                      "depth": 0.8913453221321106,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        312.375,
                        190
                      ],
                      "depth": 0.9026355147361755,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        308.7946428571429,
                        188.14285714285714
                      ],
                      "depth": 0.9139119982719421,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        305.2142857142857,
                        186.28571428571428
                      ],
                      "depth": 0.9252014756202698,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        301.63392857142856,
                        184.42857142857142
                      ],
                      "depth": 0.937045693397522,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        298.05357142857144,
                        182.57142857142856
                      ],
                      "depth": 0.9426912665367126,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        294.4732142857143,
                        180.71428571428572
                      ],
                      "depth": 0.9548681974411011,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        290.89285714285717,
                        178.85714285714286
                      ],
                      "depth": 0.9671870470046997,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        287.3125,
                        177
                      ],
                      "depth": 0.9798439145088196,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        283.7321428571429,
                        175.14285714285714
                      ],
                      "depth": 0.9932024478912354,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        280.1517857142857,
                        173.28571428571428
                      ],
                      "depth": 1.0066845417022705,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        276.57142857142856,
                        171.42857142857142
                      ],
                      "depth": 1.0207078456878662,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        272.99107142857144,
                        169.57142857142856
                      ],
                      "depth": 1.0273147821426392,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        269.4107142857143,
                        167.71428571428572
                      ],
                      "depth": 1.0417511463165283,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        265.83035714285717,
                        165.85714285714286
                      ],
                      "depth": 1.0572538375854492,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        262.25,
                        164
                      ],
                      "depth": 1.0727169513702393,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        258.6696428571429,
                        162.14285714285714
                      ],
                      "depth": 1.0890498161315918,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        255.08928571428572,
                        160.28571428571428
                      ],
                      "depth": 1.105190634727478,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        251.50892857142856,
                        158.42857142857142
                      ],
                      "depth": 1.1223012208938599,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        247.92857142857144,
                        156.57142857142856
                      ],
                      "depth": 1.1305643320083618,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        244.34821428571428,
                        154.71428571428572
                      ],
                      "depth": 1.1478757858276367,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        240.76785714285717,
                        152.85714285714286
                      ],
                      "depth": 1.1662418842315674,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        237.1875,
                        151
                      ],
                      "depth": 1.1851180791854858,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        233.6071428571429,
                        149.14285714285714
                      ],
                      "depth": 1.2042089700698853,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        230.02678571428572,
                        147.28571428571428
                      ],
                      "depth": 1.2235352993011475,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        226.44642857142856,
                        145.42857142857142
                      ],
                      "depth": 1.244093418121338,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        222.86607142857144,
                        143.57142857142856
                      ],
                      "depth": 1.2543609142303467,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        219.28571428571428,
                        141.71428571428572
                      ],
                      "depth": 1.2764759063720703,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        215.70535714285717,
                        139.85714285714286
                      ],
                      "depth": 1.2995259761810303,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        212.125,
                        138
                      ],
                      "depth": 1.322535753250122,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        208.5446428571429,
                        136.14285714285714
                      ],
                      "depth": 1.3471208810806274,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        204.96428571428572,
                        134.28571428571428
                      ],
                      "depth": 1.3723642826080322,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        201.38392857142856,
                        132.42857142857142
                      ],
                      "depth": 1.398107886314392,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        197.80357142857144,
                        130.57142857142856
                      ],
                      "depth": 1.4113633632659912,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        194.22321428571428,
                        128.7142857142857
                      ],
                      "depth": 1.438766598701477,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        190.64285714285717,
                        126.85714285714286
                      ],
                      "depth": 1.4671088457107544,
                      "warnings": [
                        "adjacent_depth_jump"
                      ]
                    },
                    {
                      "pixel": [
                        187.0625,
                        125
                      ],
                      "depth": 1.1886518001556396,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        183.4821428571429,
                        123.14285714285714
                      ],
                      "depth": 1.1824588775634766,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        179.90178571428572,
                        121.28571428571428
                      ],
                      "depth": 1.177356481552124,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        176.32142857142856,
                        119.42857142857142
                      ],
                      "depth": 1.171544075012207,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        172.74107142857144,
                        117.57142857142856
                      ],
                      "depth": 1.1667628288269043,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        169.16071428571428,
                        115.7142857142857
                      ],
                      "depth": 1.1601734161376953,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        165.58035714285717,
                        113.85714285714286
                      ],
                      "depth": 1.1553149223327637,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        162,
                        112
                      ],
                      "depth": 1.1647224426269531,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                },
                "direction": {
                  "sample_count": 31,
                  "valid_sample_count": 31,
                  "relative_line_residual": 0.056104066132390835,
                  "quality_is_advisory": true,
                  "warnings": [
                    {
                      "code": "segment_noncollinearity",
                      "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                      "severity": "warning",
                      "relative_line_residual": 0.056104066132390835
                    }
                  ],
                  "profile": [
                    {
                      "pixel": [
                        71,
                        426
                      ],
                      "depth": 0.349338561296463,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        73.79984905533334,
                        423.10002638366666
                      ],
                      "depth": 0.3522413969039917,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        76.59969811066667,
                        420.2000527673333
                      ],
                      "depth": 0.35501083731651306,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        79.399547166,
                        417.300079151
                      ],
                      "depth": 0.3578833341598511,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        82.19939622133333,
                        414.4001055346667
                      ],
                      "depth": 0.36099210381507874,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        84.99924527666667,
                        411.50013191833335
                      ],
                      "depth": 0.36302119493484497,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        87.799094332,
                        408.600158302
                      ],
                      "depth": 0.36611783504486084,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        90.59894338733334,
                        405.70018468566667
                      ],
                      "depth": 0.3692396581172943,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        93.39879244266666,
                        402.80021106933333
                      ],
                      "depth": 0.3724810779094696,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        96.198641498,
                        399.900237453
                      ],
                      "depth": 0.375777006149292,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        98.99849055333333,
                        397.00026383666665
                      ],
                      "depth": 0.37898480892181396,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        101.79833960866667,
                        394.1002902203333
                      ],
                      "depth": 0.3823491334915161,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        104.59818866399999,
                        391.200316604
                      ],
                      "depth": 0.38577646017074585,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        107.39803771933333,
                        388.3003429876667
                      ],
                      "depth": 0.3892654478549957,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        110.19788677466667,
                        385.40036937133334
                      ],
                      "depth": 0.39289191365242004,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        112.99773583,
                        382.500395755
                      ],
                      "depth": 0.39534294605255127,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        115.79758488533332,
                        379.60042213866666
                      ],
                      "depth": 0.3989468216896057,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        118.59743394066666,
                        376.7004485223333
                      ],
                      "depth": 0.4027419984340668,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        121.397282996,
                        373.800474906
                      ],
                      "depth": 0.4065489172935486,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        124.19713205133333,
                        370.90050128966664
                      ],
                      "depth": 0.4104014039039612,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        126.99698110666665,
                        368.00052767333335
                      ],
                      "depth": 0.4143865704536438,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        129.796830162,
                        365.100554057
                      ],
                      "depth": 0.41837453842163086,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        132.59667921733333,
                        362.20058044066667
                      ],
                      "depth": 0.42257896065711975,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        135.39652827266667,
                        359.30060682433333
                      ],
                      "depth": 0.426702618598938,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        138.19637732799998,
                        356.400633208
                      ],
                      "depth": 0.43087446689605713,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        140.99622638333332,
                        353.50065959166665
                      ],
                      "depth": 0.43370720744132996,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        143.79607543866666,
                        350.60068597533336
                      ],
                      "depth": 0.4379258453845978,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        146.59592449399997,
                        347.700712359
                      ],
                      "depth": 0.4424521327018738,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        149.39577354933334,
                        344.8007387426667
                      ],
                      "depth": 0.443625271320343,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        152.19562260466665,
                        341.90076512633334
                      ],
                      "depth": 0.44466760754585266,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        154.99547166,
                        339.00079151
                      ],
                      "depth": 0.4454422891139984,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                }
              },
              "warnings": [
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 0.1359091995911236,
                  "segment": "reference"
                },
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 0.056104066132390835,
                  "segment": "direction"
                }
              ],
              "sampling_policy": "center-pixel depth sampling",
              "quality_is_advisory": true,
              "M": [
                105,
                310
              ]
            },
            "arguments": {
              "id": "yellow_move",
              "kind": "move",
              "mode": "ruler",
              "object_id": "yellow_cube",
              "reference_id": "red_blue",
              "A": [
                71,
                426
              ],
              "B": [
                154.99547166,
                339.00079151
              ],
              "P": [
                100,
                266
              ],
              "M": [
                105,
                310
              ],
              "length_ratio": "0.3565855887347109",
              "anchor_fraction": 0,
              "description": "Translate yellow cube using corresponding top-face centers: displacement equals (red_top + blue_top)/2 - yellow_top.",
              "edit_prompt": "Move the yellow cube along the indicated displacement so its center is halfway between the red and blue cube centers, keeping it resting on the table. Preserve its size and orientation, and leave the red cube, blue cube, table, and background unchanged."
            },
            "control_contract": "five-point control",
            "edit_prompt": "Move the yellow cube along the indicated displacement so its center is halfway between the red and blue cube centers, keeping it resting on the table. Preserve its size and orientation, and leave the red cube, blue cube, table, and background unchanged."
          },
          "note": "Anchor the move at the yellow cube's top center but take the direction from the two tabletop samples.",
          "commentary": "not logged",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ],
            "candidate_A": [
              71,
              426
            ],
            "candidate_B": [
              154.99547166,
              339.00079151
            ],
            "R0": [
              563,
              320
            ],
            "R1": [
              162,
              112
            ],
            "A": [
              71,
              426
            ],
            "B": [
              154.99547166,
              339.00079151
            ],
            "P": [
              100,
              266
            ],
            "locator": [
              105,
              310
            ]
          },
          "lines": {
            "candidate axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ],
            "reference": [
              [
                563,
                320
              ],
              [
                162,
                112
              ]
            ],
            "axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ],
            "move": [
              [
                100,
                266
              ],
              [
                255.94172519366205,
                160.72787740691942
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "Logged target-ruler preview",
              "src": "static/hd/agent/d2-7-preview.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d2-7-preview-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Shifted scene",
              "src": "static/hd/agent/d2-cue-move.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d2-cue-move-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Logged ruler detail",
              "src": "static/hd/agent/d2-7-detail.webp",
              "width": 552,
              "height": 516,
              "thumb": "static/hd/agent/d2-7-detail-sm.webp",
              "thumbWidth": 480
            }
          ]
        },
        {
          "tool": "submit_plan",
          "seq": 25,
          "ok": true,
          "args": {
            "reviewed_revision": 3,
            "summary": "Reviewed one MOVE ruler for yellow only. Measured corresponding top-face centers at yellow (100,266), red (563,320), blue (162,112); identical resting cubes share the same center-to-top offset. Target is (red_top+blue_top)/2, not the image-space midpoint. Red-blue reference length 0.983204695 predicted units; displacement 0.350596625, ratio 0.356585589, anchor fraction zero. Target top center projects to (255.942,160.728). Preserve cube size/orientation and all other objects. Exactness is relative to estimated depth and selected face centers; table support is not independently verified. Segment warnings reflect intervening surfaces, while all five center depths are defined."
          },
          "result": {
            "status": "submitted",
            "revision": 3,
            "summary": "Reviewed one MOVE ruler for yellow only. Measured corresponding top-face centers at yellow (100,266), red (563,320), blue (162,112); identical resting cubes share the same center-to-top offset. Target is (red_top+blue_top)/2, not the image-space midpoint. Red-blue reference length 0.983204695 predicted units; displacement 0.350596625, ratio 0.356585589, anchor fraction zero. Target top center projects to (255.942,160.728). Preserve cube size/orientation and all other objects. Exactness is relative to estimated depth and selected face centers; table support is not independently verified. Segment warnings reflect intervening surfaces, while all five center depths are defined.",
            "control_contract": "five-point control",
            "quality_warnings_do_not_block_submission": true
          },
          "note": "Submit the previewed ruler for the yellow cube, preserving its orientation and contact with the table.",
          "commentary": "Reviewed the ruler: it moves the yellow cube’s top-face center to the 3D midpoint of the red and blue top-face centers, projected near pixel (256, 161). For identical cubes resting on the same table, these corresponding top-face centers give the same translation as the cube centers. The displacement is 0.356586 times the measured red–blue separation. Accuracy remains limited by predicted depth and visually selected face centers; this overlay does not verify table contact after editing.",
          "points": {
            "yellow_top": [
              100,
              266
            ],
            "red_top": [
              563,
              320
            ],
            "blue_top": [
              162,
              112
            ],
            "candidate_A": [
              71,
              426
            ],
            "candidate_B": [
              154.99547166,
              339.00079151
            ],
            "R0": [
              563,
              320
            ],
            "R1": [
              162,
              112
            ],
            "A": [
              71,
              426
            ],
            "B": [
              154.99547166,
              339.00079151
            ],
            "P": [
              100,
              266
            ],
            "locator": [
              105,
              310
            ]
          },
          "lines": {
            "candidate axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ],
            "reference": [
              [
                563,
                320
              ],
              [
                162,
                112
              ]
            ],
            "axis": [
              [
                71,
                426
              ],
              [
                154.99547166,
                339.00079151
              ]
            ],
            "move": [
              [
                100,
                266
              ],
              [
                255.94172519366205,
                160.72787740691942
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "RulerEdit output",
              "src": "static/hd/agent/d2-result.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d2-result-sm.webp",
              "thumbWidth": 480
            }
          ]
        }
      ],
      "submission": {
        "kind": "move",
        "points (x, y)": {
          "A": [
            71,
            426
          ],
          "B": [
            154.99547166,
            339.00079151
          ],
          "P": [
            100,
            266
          ],
          "R0": [
            563,
            320
          ],
          "R1": [
            162,
            112
          ]
        },
        "locator (x, y)": [
          105,
          310
        ],
        "r": 0.3565855887347109,
        "alpha": 0,
        "edit instruction": "Move the yellow cube along the indicated displacement so its center is halfway between the red and blue cube centers, keeping it resting on the table. Preserve its size and orientation, and leave the red cube, blue cube, table, and background unchanged."
      }
    },
    {
      "title": "Center the sofa",
      "request": "Push the sofa back against the wall, and center it so that its middle is directly below the middle of the painting.",
      "source": {
        "src": "static/hd/agent/d3-source.webp",
        "width": 1672,
        "height": 941,
        "thumb": "static/hd/agent/d3-source-sm.webp",
        "thumbWidth": 480
      },
      "size": [
        768,
        512
      ],
      "frameBox": null,
      "supplied": null,
      "steps": [
        {
          "tool": "measure_points",
          "seq": 4,
          "ok": true,
          "args": {
            "points": [
              {
                "id": "sofa_back_middle",
                "pixel": [
                  237,
                  261
                ]
              },
              {
                "id": "painting_middle",
                "pixel": [
                  396,
                  154
                ]
              },
              {
                "id": "wall_lower",
                "pixel": [
                  480,
                  325
                ]
              },
              {
                "id": "wall_upper",
                "pixel": [
                  480,
                  220
                ]
              },
              {
                "id": "wall_left",
                "pixel": [
                  300,
                  230
                ]
              },
              {
                "id": "wall_right",
                "pixel": [
                  550,
                  230
                ]
              }
            ]
          },
          "result": {
            "sofa_back_middle": {
              "pixel": [
                237,
                261
              ],
              "xyz": [
                -0.9099914060820389,
                0.03416350186304684,
                3.2773547172546387
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 3.2773547172546387,
                "depth_source": "center_sample",
                "sample_pixel": [
                  237,
                  261
                ],
                "requested_pixel": [
                  237,
                  261
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.005394354899840844,
                "inverse_plane_residual": 0.0010691678623725883,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 3.2564711570739746,
                  "p10": 3.258771276473999,
                  "median": 3.2773547172546387,
                  "p90": 3.3034385204315186,
                  "max": 3.307305335998535
                },
                "mad": 0.017679214477539062,
                "std": 0.017015844207153727,
                "patch_origin": [
                  235,
                  259
                ],
                "patch_bounds": [
                  235,
                  259,
                  240,
                  264
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    3.2981839179992676,
                    3.301349401473999,
                    3.3048312664031982,
                    3.306989908218384,
                    3.307305335998535
                  ],
                  [
                    3.2906484603881836,
                    3.294023275375366,
                    3.2955548763275146,
                    3.2950339317321777,
                    3.295680284500122
                  ],
                  [
                    3.2761244773864746,
                    3.276324987411499,
                    3.2773547172546387,
                    3.2800333499908447,
                    3.2816162109375
                  ],
                  [
                    3.263324499130249,
                    3.2648470401763916,
                    3.266587018966675,
                    3.2686569690704346,
                    3.269524574279785
                  ],
                  [
                    3.2564711570739746,
                    3.2576751708984375,
                    3.2586963176727295,
                    3.2588837146759033,
                    3.2594404220581055
                  ]
                ],
                "horizontal_profile": [
                  3.2761244773864746,
                  3.276324987411499,
                  3.2773547172546387,
                  3.2800333499908447,
                  3.2816162109375
                ],
                "vertical_profile": [
                  3.3048312664031982,
                  3.2955548763275146,
                  3.2773547172546387,
                  3.266587018966675,
                  3.2586963176727295
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      237,
                      260
                    ],
                    "to": [
                      237,
                      261
                    ],
                    "depth_from": 3.2955548763275146,
                    "depth_to": 3.2773547172546387,
                    "absolute_jump": 0.018200159072875977,
                    "relative_jump": 0.005553307665189752
                  },
                  {
                    "from": [
                      236,
                      260
                    ],
                    "to": [
                      236,
                      261
                    ],
                    "depth_from": 3.294023275375366,
                    "depth_to": 3.276324987411499,
                    "absolute_jump": 0.017698287963867188,
                    "relative_jump": 0.0054018719241432575
                  },
                  {
                    "from": [
                      238,
                      260
                    ],
                    "to": [
                      238,
                      261
                    ],
                    "depth_from": 3.2950339317321777,
                    "depth_to": 3.2800333499908447,
                    "absolute_jump": 0.015000581741333008,
                    "relative_jump": 0.004573301592002068
                  },
                  {
                    "from": [
                      235,
                      260
                    ],
                    "to": [
                      235,
                      261
                    ],
                    "depth_from": 3.2906484603881836,
                    "depth_to": 3.2761244773864746,
                    "absolute_jump": 0.014523983001708984,
                    "relative_jump": 0.004433281794376592
                  },
                  {
                    "from": [
                      239,
                      260
                    ],
                    "to": [
                      239,
                      261
                    ],
                    "depth_from": 3.295680284500122,
                    "depth_to": 3.2816162109375,
                    "absolute_jump": 0.01406407356262207,
                    "relative_jump": 0.004285715531190715
                  },
                  {
                    "from": [
                      235,
                      261
                    ],
                    "to": [
                      235,
                      262
                    ],
                    "depth_from": 3.2761244773864746,
                    "depth_to": 3.263324499130249,
                    "absolute_jump": 0.012799978256225586,
                    "relative_jump": 0.003922373720307948
                  },
                  {
                    "from": [
                      239,
                      261
                    ],
                    "to": [
                      239,
                      262
                    ],
                    "depth_from": 3.2816162109375,
                    "depth_to": 3.269524574279785,
                    "absolute_jump": 0.012091636657714844,
                    "relative_jump": 0.0036982859076318164
                  },
                  {
                    "from": [
                      238,
                      259
                    ],
                    "to": [
                      238,
                      260
                    ],
                    "depth_from": 3.306989908218384,
                    "depth_to": 3.2950339317321777,
                    "absolute_jump": 0.011955976486206055,
                    "relative_jump": 0.003628483570705105
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 3.2564711570739746,
                    "max": 3.307305335998535,
                    "median": 3.2773547172546387,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "painting_middle": {
              "pixel": [
                396,
                154
              ],
              "xyz": [
                0.11361953629972503,
                -0.9225906881161667,
                4.795863151550293
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.795863151550293,
                "depth_source": "center_sample",
                "sample_pixel": [
                  396,
                  154
                ],
                "requested_pixel": [
                  396,
                  154
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00005110695273302881,
                "inverse_plane_residual": 0.00004700779416558885,
                "center_to_median_relative": 0.00003122097890694756,
                "quantiles": {
                  "min": 4.794896125793457,
                  "p10": 4.795087718963623,
                  "median": 4.795713424682617,
                  "p90": 4.796061420440674,
                  "max": 4.796274185180664
                },
                "mad": 0.00024509429931640625,
                "std": 0.0003724527033929992,
                "patch_origin": [
                  394,
                  152
                ],
                "patch_bounds": [
                  394,
                  152,
                  399,
                  157
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.7950544357299805,
                    4.795114040374756,
                    4.795137405395508,
                    4.795070171356201,
                    4.794896125793457
                  ],
                  [
                    4.795468330383301,
                    4.795527458190918,
                    4.795605659484863,
                    4.795462131500244,
                    4.795254230499268
                  ],
                  [
                    4.795918941497803,
                    4.795889854431152,
                    4.795863151550293,
                    4.795774459838867,
                    4.795664310455322
                  ],
                  [
                    4.795829772949219,
                    4.795839309692383,
                    4.795735836029053,
                    4.795713424682617,
                    4.795539855957031
                  ],
                  [
                    4.796274185180664,
                    4.7961835861206055,
                    4.796044826507568,
                    4.796072483062744,
                    4.796009540557861
                  ]
                ],
                "horizontal_profile": [
                  4.795918941497803,
                  4.795889854431152,
                  4.795863151550293,
                  4.795774459838867,
                  4.795664310455322
                ],
                "vertical_profile": [
                  4.795137405395508,
                  4.795605659484863,
                  4.795863151550293,
                  4.795735836029053,
                  4.796044826507568
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      398,
                      155
                    ],
                    "to": [
                      398,
                      156
                    ],
                    "depth_from": 4.795539855957031,
                    "depth_to": 4.796009540557861,
                    "absolute_jump": 0.0004696846008300781,
                    "relative_jump": 0.0000979419658553426
                  },
                  {
                    "from": [
                      396,
                      152
                    ],
                    "to": [
                      396,
                      153
                    ],
                    "depth_from": 4.795137405395508,
                    "depth_to": 4.795605659484863,
                    "absolute_jump": 0.00046825408935546875,
                    "relative_jump": 0.00009765186057621359
                  },
                  {
                    "from": [
                      394,
                      153
                    ],
                    "to": [
                      394,
                      154
                    ],
                    "depth_from": 4.795468330383301,
                    "depth_to": 4.795918941497803,
                    "absolute_jump": 0.0004506111145019531,
                    "relative_jump": 0.0000939660286456184
                  },
                  {
                    "from": [
                      394,
                      155
                    ],
                    "to": [
                      394,
                      156
                    ],
                    "depth_from": 4.795829772949219,
                    "depth_to": 4.796274185180664,
                    "absolute_jump": 0.0004444122314453125,
                    "relative_jump": 0.00009266638986062657
                  },
                  {
                    "from": [
                      394,
                      152
                    ],
                    "to": [
                      394,
                      153
                    ],
                    "depth_from": 4.7950544357299805,
                    "depth_to": 4.795468330383301,
                    "absolute_jump": 0.0004138946533203125,
                    "relative_jump": 0.00008631698740189647
                  },
                  {
                    "from": [
                      395,
                      152
                    ],
                    "to": [
                      395,
                      153
                    ],
                    "depth_from": 4.795114040374756,
                    "depth_to": 4.795527458190918,
                    "absolute_jump": 0.0004134178161621094,
                    "relative_jump": 0.00008621647215918961
                  },
                  {
                    "from": [
                      398,
                      153
                    ],
                    "to": [
                      398,
                      154
                    ],
                    "depth_from": 4.795254230499268,
                    "depth_to": 4.795664310455322,
                    "absolute_jump": 0.0004100799560546875,
                    "relative_jump": 0.00008551787587120093
                  },
                  {
                    "from": [
                      397,
                      152
                    ],
                    "to": [
                      397,
                      153
                    ],
                    "depth_from": 4.795070171356201,
                    "depth_to": 4.795462131500244,
                    "absolute_jump": 0.00039196014404296875,
                    "relative_jump": 0.00008174231659515209
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.794896125793457,
                    "max": 4.796274185180664,
                    "median": 4.795713424682617,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "wall_lower": {
              "pixel": [
                480,
                325
              ],
              "xyz": [
                0.8935804386643463,
                0.6435631510802264,
                4.885737419128418
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.885737419128418,
                "depth_source": "center_sample",
                "sample_pixel": [
                  480,
                  325
                ],
                "requested_pixel": [
                  480,
                  325
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00006382895246148449,
                "inverse_plane_residual": 0.00006309424386701027,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 4.884480953216553,
                  "p10": 4.885085487365723,
                  "median": 4.885737419128418,
                  "p90": 4.8861470222473145,
                  "max": 4.886216640472412
                },
                "mad": 0.00031185150146484375,
                "std": 0.0004348353333924223,
                "patch_origin": [
                  478,
                  323
                ],
                "patch_bounds": [
                  478,
                  323,
                  483,
                  328
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.88532829284668,
                    4.885234832763672,
                    4.885191917419434,
                    4.884893417358398,
                    4.884480953216553
                  ],
                  [
                    4.88576078414917,
                    4.885746479034424,
                    4.8855977058410645,
                    4.885325908660889,
                    4.885014533996582
                  ],
                  [
                    4.8859357833862305,
                    4.88584566116333,
                    4.885737419128418,
                    4.885497570037842,
                    4.885213851928711
                  ],
                  [
                    4.886165142059326,
                    4.886049270629883,
                    4.885993003845215,
                    4.88580322265625,
                    4.885497570037842
                  ],
                  [
                    4.886216640472412,
                    4.88616418838501,
                    4.8861212730407715,
                    4.88590145111084,
                    4.8856377601623535
                  ]
                ],
                "horizontal_profile": [
                  4.8859357833862305,
                  4.88584566116333,
                  4.885737419128418,
                  4.885497570037842,
                  4.885213851928711
                ],
                "vertical_profile": [
                  4.885191917419434,
                  4.8855977058410645,
                  4.885737419128418,
                  4.885993003845215,
                  4.8861212730407715
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      482,
                      323
                    ],
                    "to": [
                      482,
                      324
                    ],
                    "depth_from": 4.884480953216553,
                    "depth_to": 4.885014533996582,
                    "absolute_jump": 0.0005335807800292969,
                    "relative_jump": 0.0001092400165216983
                  },
                  {
                    "from": [
                      479,
                      323
                    ],
                    "to": [
                      479,
                      324
                    ],
                    "depth_from": 4.885234832763672,
                    "depth_to": 4.885746479034424,
                    "absolute_jump": 0.0005116462707519531,
                    "relative_jump": 0.00010473319876467533
                  },
                  {
                    "from": [
                      481,
                      323
                    ],
                    "to": [
                      481,
                      324
                    ],
                    "depth_from": 4.884893417358398,
                    "depth_to": 4.885325908660889,
                    "absolute_jump": 0.0004324913024902344,
                    "relative_jump": 0.00008853648698933385
                  },
                  {
                    "from": [
                      478,
                      323
                    ],
                    "to": [
                      478,
                      324
                    ],
                    "depth_from": 4.88532829284668,
                    "depth_to": 4.88576078414917,
                    "absolute_jump": 0.0004324913024902344,
                    "relative_jump": 0.00008852860576913692
                  },
                  {
                    "from": [
                      481,
                      323
                    ],
                    "to": [
                      482,
                      323
                    ],
                    "depth_from": 4.884893417358398,
                    "depth_to": 4.884480953216553,
                    "absolute_jump": 0.0004124641418457031,
                    "relative_jump": 0.00008444380186887313
                  },
                  {
                    "from": [
                      480,
                      323
                    ],
                    "to": [
                      480,
                      324
                    ],
                    "depth_from": 4.885191917419434,
                    "depth_to": 4.8855977058410645,
                    "absolute_jump": 0.0004057884216308594,
                    "relative_jump": 0.00008306499079062058
                  },
                  {
                    "from": [
                      481,
                      324
                    ],
                    "to": [
                      482,
                      324
                    ],
                    "depth_from": 4.885325908660889,
                    "depth_to": 4.885014533996582,
                    "absolute_jump": 0.0003113746643066406,
                    "relative_jump": 0.0000637407856495967
                  },
                  {
                    "from": [
                      481,
                      325
                    ],
                    "to": [
                      481,
                      326
                    ],
                    "depth_from": 4.885497570037842,
                    "depth_to": 4.88580322265625,
                    "absolute_jump": 0.0003056526184082031,
                    "relative_jump": 0.00006256325257077871
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.884480953216553,
                    "max": 4.886216640472412,
                    "median": 4.885737419128418,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "wall_upper": {
              "pixel": [
                480,
                220
              ],
              "xyz": [
                0.8838892381505039,
                -0.3251613447589853,
                4.832749843597412
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.832749843597412,
                "depth_source": "center_sample",
                "sample_pixel": [
                  480,
                  220
                ],
                "requested_pixel": [
                  480,
                  220
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00010902800204163567,
                "inverse_plane_residual": 0.000025830210745645197,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 4.831479072570801,
                  "p10": 4.831793117523193,
                  "median": 4.832749843597412,
                  "p90": 4.833478164672852,
                  "max": 4.833734512329102
                },
                "mad": 0.0005269050598144531,
                "std": 0.0006383738873422907,
                "patch_origin": [
                  478,
                  218
                ],
                "patch_bounds": [
                  478,
                  218,
                  483,
                  223
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.831940174102783,
                    4.8318257331848145,
                    4.831771373748779,
                    4.831684112548828,
                    4.831479072570801
                  ],
                  [
                    4.832372665405273,
                    4.8322601318359375,
                    4.832165241241455,
                    4.832119941711426,
                    4.831969738006592
                  ],
                  [
                    4.832920074462891,
                    4.832806587219238,
                    4.832749843597412,
                    4.832667350769043,
                    4.832547187805176
                  ],
                  [
                    4.8332438468933105,
                    4.833065032958984,
                    4.833035469055176,
                    4.833012580871582,
                    4.8328328132629395
                  ],
                  [
                    4.833734512329102,
                    4.83357572555542,
                    4.833522796630859,
                    4.83341121673584,
                    4.833276748657227
                  ]
                ],
                "horizontal_profile": [
                  4.832920074462891,
                  4.832806587219238,
                  4.832749843597412,
                  4.832667350769043,
                  4.832547187805176
                ],
                "vertical_profile": [
                  4.831771373748779,
                  4.832165241241455,
                  4.832749843597412,
                  4.833035469055176,
                  4.833522796630859
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      480,
                      219
                    ],
                    "to": [
                      480,
                      220
                    ],
                    "depth_from": 4.832165241241455,
                    "depth_to": 4.832749843597412,
                    "absolute_jump": 0.0005846023559570312,
                    "relative_jump": 0.0001209814496755161
                  },
                  {
                    "from": [
                      482,
                      219
                    ],
                    "to": [
                      482,
                      220
                    ],
                    "depth_from": 4.831969738006592,
                    "depth_to": 4.832547187805176,
                    "absolute_jump": 0.0005774497985839844,
                    "relative_jump": 0.00011950608755720577
                  },
                  {
                    "from": [
                      481,
                      219
                    ],
                    "to": [
                      481,
                      220
                    ],
                    "depth_from": 4.832119941711426,
                    "depth_to": 4.832667350769043,
                    "absolute_jump": 0.0005474090576171875,
                    "relative_jump": 0.0001132854863332113
                  },
                  {
                    "from": [
                      478,
                      219
                    ],
                    "to": [
                      478,
                      220
                    ],
                    "depth_from": 4.832372665405273,
                    "depth_to": 4.832920074462891,
                    "absolute_jump": 0.0005474090576171875,
                    "relative_jump": 0.00011327956172255981
                  },
                  {
                    "from": [
                      479,
                      219
                    ],
                    "to": [
                      479,
                      220
                    ],
                    "depth_from": 4.8322601318359375,
                    "depth_to": 4.832806587219238,
                    "absolute_jump": 0.0005464553833007812,
                    "relative_jump": 0.00011308484402580465
                  },
                  {
                    "from": [
                      479,
                      221
                    ],
                    "to": [
                      479,
                      222
                    ],
                    "depth_from": 4.833065032958984,
                    "depth_to": 4.83357572555542,
                    "absolute_jump": 0.0005106925964355469,
                    "relative_jump": 0.00010566640278020047
                  },
                  {
                    "from": [
                      482,
                      218
                    ],
                    "to": [
                      482,
                      219
                    ],
                    "depth_from": 4.831479072570801,
                    "depth_to": 4.831969738006592,
                    "absolute_jump": 0.0004906654357910156,
                    "relative_jump": 0.00010155594765516299
                  },
                  {
                    "from": [
                      478,
                      221
                    ],
                    "to": [
                      478,
                      222
                    ],
                    "depth_from": 4.8332438468933105,
                    "depth_to": 4.833734512329102,
                    "absolute_jump": 0.0004906654357910156,
                    "relative_jump": 0.00010151886627992155
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.831479072570801,
                    "max": 4.833734512329102,
                    "median": 4.832749843597412,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "wall_left": {
              "pixel": [
                300,
                230
              ],
              "xyz": [
                -0.7661161492591627,
                -0.2339636279768088,
                4.8409647941589355
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.8409647941589355,
                "depth_source": "center_sample",
                "sample_pixel": [
                  300,
                  230
                ],
                "requested_pixel": [
                  300,
                  230
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00019473536822763924,
                "inverse_plane_residual": 0.000047985417852014846,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 4.839081764221191,
                  "p10": 4.839508056640625,
                  "median": 4.8409647941589355,
                  "p90": 4.842052268981933,
                  "max": 4.8425188064575195
                },
                "mad": 0.0009427070617675781,
                "std": 0.0010109033864932105,
                "patch_origin": [
                  298,
                  228
                ],
                "patch_bounds": [
                  298,
                  228,
                  303,
                  233
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.839081764221191,
                    4.839195728302002,
                    4.839469909667969,
                    4.839691638946533,
                    4.839809894561768
                  ],
                  [
                    4.839565277099609,
                    4.839890003204346,
                    4.840160369873047,
                    4.840442657470703,
                    4.840549468994141
                  ],
                  [
                    4.840590476989746,
                    4.840780258178711,
                    4.8409647941589355,
                    4.841071605682373,
                    4.841282367706299
                  ],
                  [
                    4.841279029846191,
                    4.841483116149902,
                    4.841556072235107,
                    4.841660499572754,
                    4.84191370010376
                  ],
                  [
                    4.841907501220703,
                    4.842007637023926,
                    4.8420820236206055,
                    4.84229850769043,
                    4.8425188064575195
                  ]
                ],
                "horizontal_profile": [
                  4.840590476989746,
                  4.840780258178711,
                  4.8409647941589355,
                  4.841071605682373,
                  4.841282367706299
                ],
                "vertical_profile": [
                  4.839469909667969,
                  4.840160369873047,
                  4.8409647941589355,
                  4.841556072235107,
                  4.8420820236206055
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      298,
                      229
                    ],
                    "to": [
                      298,
                      230
                    ],
                    "depth_from": 4.839565277099609,
                    "depth_to": 4.840590476989746,
                    "absolute_jump": 0.0010251998901367188,
                    "relative_jump": 0.00021183718607699603
                  },
                  {
                    "from": [
                      299,
                      229
                    ],
                    "to": [
                      299,
                      230
                    ],
                    "depth_from": 4.839890003204346,
                    "depth_to": 4.840780258178711,
                    "absolute_jump": 0.0008902549743652344,
                    "relative_jump": 0.00018394115853373182
                  },
                  {
                    "from": [
                      300,
                      229
                    ],
                    "to": [
                      300,
                      230
                    ],
                    "depth_from": 4.840160369873047,
                    "depth_to": 4.8409647941589355,
                    "absolute_jump": 0.0008044242858886719,
                    "relative_jump": 0.0001661978580081162
                  },
                  {
                    "from": [
                      301,
                      228
                    ],
                    "to": [
                      301,
                      229
                    ],
                    "depth_from": 4.839691638946533,
                    "depth_to": 4.840442657470703,
                    "absolute_jump": 0.0007510185241699219,
                    "relative_jump": 0.00015517900316752367
                  },
                  {
                    "from": [
                      302,
                      228
                    ],
                    "to": [
                      302,
                      229
                    ],
                    "depth_from": 4.839809894561768,
                    "depth_to": 4.840549468994141,
                    "absolute_jump": 0.0007395744323730469,
                    "relative_jump": 0.00015281063688143344
                  },
                  {
                    "from": [
                      302,
                      229
                    ],
                    "to": [
                      302,
                      230
                    ],
                    "depth_from": 4.840549468994141,
                    "depth_to": 4.841282367706299,
                    "absolute_jump": 0.0007328987121582031,
                    "relative_jump": 0.00015140816488969764
                  },
                  {
                    "from": [
                      299,
                      230
                    ],
                    "to": [
                      299,
                      231
                    ],
                    "depth_from": 4.840780258178711,
                    "depth_to": 4.841483116149902,
                    "absolute_jump": 0.0007028579711914062,
                    "relative_jump": 0.00014519518212046433
                  },
                  {
                    "from": [
                      299,
                      228
                    ],
                    "to": [
                      299,
                      229
                    ],
                    "depth_from": 4.839195728302002,
                    "depth_to": 4.839890003204346,
                    "absolute_jump": 0.00069427490234375,
                    "relative_jump": 0.00014346906827580628
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.839081764221191,
                    "max": 4.8425188064575195,
                    "median": 4.8409647941589355,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            },
            "wall_right": {
              "pixel": [
                550,
                230
              ],
              "xyz": [
                1.5231379394352054,
                -0.2332733916041689,
                4.826683044433594
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.826683044433594,
                "depth_source": "center_sample",
                "sample_pixel": [
                  550,
                  230
                ],
                "requested_pixel": [
                  550,
                  230
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00020637626591932576,
                "inverse_plane_residual": 0.000031107016832670625,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 4.824570655822754,
                  "p10": 4.825360488891602,
                  "median": 4.826683044433594,
                  "p90": 4.828084278106689,
                  "max": 4.828592777252197
                },
                "mad": 0.0009961128234863281,
                "std": 0.0010920699338620094,
                "patch_origin": [
                  548,
                  228
                ],
                "patch_bounds": [
                  548,
                  228,
                  553,
                  233
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.825620651245117,
                    4.825523853302002,
                    4.825321197509766,
                    4.824950218200684,
                    4.824570655822754
                  ],
                  [
                    4.826291561126709,
                    4.826200485229492,
                    4.825994968414307,
                    4.825686931610107,
                    4.8254194259643555
                  ],
                  [
                    4.827056884765625,
                    4.8268961906433105,
                    4.826683044433594,
                    4.826460361480713,
                    4.82618522644043
                  ],
                  [
                    4.827718734741211,
                    4.827526092529297,
                    4.827324867248535,
                    4.827119827270508,
                    4.826894283294678
                  ],
                  [
                    4.828592777252197,
                    4.828479766845703,
                    4.828206539154053,
                    4.8279008865356445,
                    4.827685832977295
                  ]
                ],
                "horizontal_profile": [
                  4.827056884765625,
                  4.8268961906433105,
                  4.826683044433594,
                  4.826460361480713,
                  4.82618522644043
                ],
                "vertical_profile": [
                  4.825321197509766,
                  4.825994968414307,
                  4.826683044433594,
                  4.827324867248535,
                  4.828206539154053
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      549,
                      231
                    ],
                    "to": [
                      549,
                      232
                    ],
                    "depth_from": 4.827526092529297,
                    "depth_to": 4.828479766845703,
                    "absolute_jump": 0.00095367431640625,
                    "relative_jump": 0.0001975492826195351
                  },
                  {
                    "from": [
                      550,
                      231
                    ],
                    "to": [
                      550,
                      232
                    ],
                    "depth_from": 4.827324867248535,
                    "depth_to": 4.828206539154053,
                    "absolute_jump": 0.0008816719055175781,
                    "relative_jump": 0.00018264192482659884
                  },
                  {
                    "from": [
                      548,
                      231
                    ],
                    "to": [
                      548,
                      232
                    ],
                    "depth_from": 4.827718734741211,
                    "depth_to": 4.828592777252197,
                    "absolute_jump": 0.0008740425109863281,
                    "relative_jump": 0.00018104669286065627
                  },
                  {
                    "from": [
                      552,
                      228
                    ],
                    "to": [
                      552,
                      229
                    ],
                    "depth_from": 4.824570655822754,
                    "depth_to": 4.8254194259643555,
                    "absolute_jump": 0.0008487701416015625,
                    "relative_jump": 0.00017592656469383143
                  },
                  {
                    "from": [
                      552,
                      231
                    ],
                    "to": [
                      552,
                      232
                    ],
                    "depth_from": 4.826894283294678,
                    "depth_to": 4.827685832977295,
                    "absolute_jump": 0.0007915496826171875,
                    "relative_jump": 0.00016398736665036343
                  },
                  {
                    "from": [
                      551,
                      231
                    ],
                    "to": [
                      551,
                      232
                    ],
                    "depth_from": 4.827119827270508,
                    "depth_to": 4.8279008865356445,
                    "absolute_jump": 0.0007810592651367188,
                    "relative_jump": 0.0001618064794505771
                  },
                  {
                    "from": [
                      551,
                      229
                    ],
                    "to": [
                      551,
                      230
                    ],
                    "depth_from": 4.825686931610107,
                    "depth_to": 4.826460361480713,
                    "absolute_jump": 0.0007734298706054688,
                    "relative_jump": 0.0001602735282181704
                  },
                  {
                    "from": [
                      552,
                      229
                    ],
                    "to": [
                      552,
                      230
                    ],
                    "depth_from": 4.8254194259643555,
                    "depth_to": 4.82618522644043,
                    "absolute_jump": 0.0007658004760742188,
                    "relative_jump": 0.0001587013290396356
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.824570655822754,
                    "max": 4.828592777252197,
                    "median": 4.826683044433594,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            }
          },
          "note": "Lift the sofa-back midpoint, painting center, and wall samples to locate the sofa and its destination.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ]
          },
          "lines": {},
          "region": null,
          "images": []
        },
        {
          "tool": "set_reference",
          "seq": 7,
          "ok": true,
          "args": {
            "id": "wall_unit",
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ]
          },
          "result": {
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "length": 2.2892987414064923,
            "locked": false,
            "segment_quality": {
              "sample_count": 63,
              "valid_sample_count": 63,
              "relative_line_residual": 0.006178482610625644,
              "quality_is_advisory": true,
              "warnings": [],
              "profile": [
                {
                  "pixel": [
                    300,
                    230
                  ],
                  "depth": 4.8409647941589355,
                  "warnings": []
                },
                {
                  "pixel": [
                    304.03225806451616,
                    230
                  ],
                  "depth": 4.841809272766113,
                  "warnings": []
                },
                {
                  "pixel": [
                    308.06451612903226,
                    230
                  ],
                  "depth": 4.842735767364502,
                  "warnings": []
                },
                {
                  "pixel": [
                    312.0967741935484,
                    230
                  ],
                  "depth": 4.843543529510498,
                  "warnings": []
                },
                {
                  "pixel": [
                    316.1290322580645,
                    230
                  ],
                  "depth": 4.844308376312256,
                  "warnings": []
                },
                {
                  "pixel": [
                    320.16129032258067,
                    230
                  ],
                  "depth": 4.844769477844238,
                  "warnings": []
                },
                {
                  "pixel": [
                    324.19354838709677,
                    230
                  ],
                  "depth": 4.845451831817627,
                  "warnings": []
                },
                {
                  "pixel": [
                    328.2258064516129,
                    230
                  ],
                  "depth": 4.846648216247559,
                  "warnings": []
                },
                {
                  "pixel": [
                    332.258064516129,
                    230
                  ],
                  "depth": 4.8470635414123535,
                  "warnings": []
                },
                {
                  "pixel": [
                    336.2903225806452,
                    230
                  ],
                  "depth": 4.847266674041748,
                  "warnings": []
                },
                {
                  "pixel": [
                    340.3225806451613,
                    230
                  ],
                  "depth": 4.847599506378174,
                  "warnings": []
                },
                {
                  "pixel": [
                    344.35483870967744,
                    230
                  ],
                  "depth": 4.8484625816345215,
                  "warnings": []
                },
                {
                  "pixel": [
                    348.38709677419354,
                    230
                  ],
                  "depth": 4.8492889404296875,
                  "warnings": []
                },
                {
                  "pixel": [
                    352.4193548387097,
                    230
                  ],
                  "depth": 4.8495659828186035,
                  "warnings": []
                },
                {
                  "pixel": [
                    356.4516129032258,
                    230
                  ],
                  "depth": 4.85009241104126,
                  "warnings": []
                },
                {
                  "pixel": [
                    360.48387096774195,
                    230
                  ],
                  "depth": 4.850288391113281,
                  "warnings": []
                },
                {
                  "pixel": [
                    364.51612903225805,
                    230
                  ],
                  "depth": 4.849998474121094,
                  "warnings": []
                },
                {
                  "pixel": [
                    368.5483870967742,
                    230
                  ],
                  "depth": 4.850309371948242,
                  "warnings": []
                },
                {
                  "pixel": [
                    372.58064516129036,
                    230
                  ],
                  "depth": 4.849841117858887,
                  "warnings": []
                },
                {
                  "pixel": [
                    376.61290322580646,
                    230
                  ],
                  "depth": 4.849528789520264,
                  "warnings": []
                },
                {
                  "pixel": [
                    380.64516129032256,
                    230
                  ],
                  "depth": 4.849778652191162,
                  "warnings": []
                },
                {
                  "pixel": [
                    384.6774193548387,
                    230
                  ],
                  "depth": 4.850245952606201,
                  "warnings": []
                },
                {
                  "pixel": [
                    388.7096774193549,
                    230
                  ],
                  "depth": 4.849924087524414,
                  "warnings": []
                },
                {
                  "pixel": [
                    392.741935483871,
                    230
                  ],
                  "depth": 4.848911285400391,
                  "warnings": []
                },
                {
                  "pixel": [
                    396.7741935483871,
                    230
                  ],
                  "depth": 4.8486480712890625,
                  "warnings": []
                },
                {
                  "pixel": [
                    400.80645161290323,
                    230
                  ],
                  "depth": 4.848077297210693,
                  "warnings": []
                },
                {
                  "pixel": [
                    404.8387096774194,
                    230
                  ],
                  "depth": 4.847421646118164,
                  "warnings": []
                },
                {
                  "pixel": [
                    408.8709677419355,
                    230
                  ],
                  "depth": 4.846517086029053,
                  "warnings": []
                },
                {
                  "pixel": [
                    412.9032258064516,
                    230
                  ],
                  "depth": 4.845477104187012,
                  "warnings": []
                },
                {
                  "pixel": [
                    416.93548387096774,
                    230
                  ],
                  "depth": 4.845128536224365,
                  "warnings": []
                },
                {
                  "pixel": [
                    420.9677419354839,
                    230
                  ],
                  "depth": 4.8447771072387695,
                  "warnings": []
                },
                {
                  "pixel": [
                    425,
                    230
                  ],
                  "depth": 4.844428062438965,
                  "warnings": []
                },
                {
                  "pixel": [
                    429.0322580645161,
                    230
                  ],
                  "depth": 4.843554973602295,
                  "warnings": []
                },
                {
                  "pixel": [
                    433.06451612903226,
                    230
                  ],
                  "depth": 4.843528747558594,
                  "warnings": []
                },
                {
                  "pixel": [
                    437.0967741935484,
                    230
                  ],
                  "depth": 4.84378719329834,
                  "warnings": []
                },
                {
                  "pixel": [
                    441.1290322580645,
                    230
                  ],
                  "depth": 4.843061923980713,
                  "warnings": []
                },
                {
                  "pixel": [
                    445.16129032258067,
                    230
                  ],
                  "depth": 4.84290885925293,
                  "warnings": []
                },
                {
                  "pixel": [
                    449.19354838709677,
                    230
                  ],
                  "depth": 4.842525482177734,
                  "warnings": []
                },
                {
                  "pixel": [
                    453.2258064516129,
                    230
                  ],
                  "depth": 4.841768741607666,
                  "warnings": []
                },
                {
                  "pixel": [
                    457.258064516129,
                    230
                  ],
                  "depth": 4.84133243560791,
                  "warnings": []
                },
                {
                  "pixel": [
                    461.2903225806451,
                    230
                  ],
                  "depth": 4.840665817260742,
                  "warnings": []
                },
                {
                  "pixel": [
                    465.3225806451613,
                    230
                  ],
                  "depth": 4.839687824249268,
                  "warnings": []
                },
                {
                  "pixel": [
                    469.35483870967744,
                    230
                  ],
                  "depth": 4.839447975158691,
                  "warnings": []
                },
                {
                  "pixel": [
                    473.38709677419354,
                    230
                  ],
                  "depth": 4.838994979858398,
                  "warnings": []
                },
                {
                  "pixel": [
                    477.4193548387097,
                    230
                  ],
                  "depth": 4.837958812713623,
                  "warnings": []
                },
                {
                  "pixel": [
                    481.45161290322585,
                    230
                  ],
                  "depth": 4.837095737457275,
                  "warnings": []
                },
                {
                  "pixel": [
                    485.48387096774195,
                    230
                  ],
                  "depth": 4.836741924285889,
                  "warnings": []
                },
                {
                  "pixel": [
                    489.51612903225805,
                    230
                  ],
                  "depth": 4.836588382720947,
                  "warnings": []
                },
                {
                  "pixel": [
                    493.54838709677415,
                    230
                  ],
                  "depth": 4.835763454437256,
                  "warnings": []
                },
                {
                  "pixel": [
                    497.5806451612903,
                    230
                  ],
                  "depth": 4.835316181182861,
                  "warnings": []
                },
                {
                  "pixel": [
                    501.61290322580646,
                    230
                  ],
                  "depth": 4.834854602813721,
                  "warnings": []
                },
                {
                  "pixel": [
                    505.64516129032256,
                    230
                  ],
                  "depth": 4.834587097167969,
                  "warnings": []
                },
                {
                  "pixel": [
                    509.6774193548387,
                    230
                  ],
                  "depth": 4.833869457244873,
                  "warnings": []
                },
                {
                  "pixel": [
                    513.7096774193549,
                    230
                  ],
                  "depth": 4.832862854003906,
                  "warnings": []
                },
                {
                  "pixel": [
                    517.741935483871,
                    230
                  ],
                  "depth": 4.832140922546387,
                  "warnings": []
                },
                {
                  "pixel": [
                    521.7741935483871,
                    230
                  ],
                  "depth": 4.8315019607543945,
                  "warnings": []
                },
                {
                  "pixel": [
                    525.8064516129032,
                    230
                  ],
                  "depth": 4.83082914352417,
                  "warnings": []
                },
                {
                  "pixel": [
                    529.8387096774193,
                    230
                  ],
                  "depth": 4.830672264099121,
                  "warnings": []
                },
                {
                  "pixel": [
                    533.8709677419355,
                    230
                  ],
                  "depth": 4.829738140106201,
                  "warnings": []
                },
                {
                  "pixel": [
                    537.9032258064516,
                    230
                  ],
                  "depth": 4.8292236328125,
                  "warnings": []
                },
                {
                  "pixel": [
                    541.9354838709678,
                    230
                  ],
                  "depth": 4.828075408935547,
                  "warnings": []
                },
                {
                  "pixel": [
                    545.9677419354839,
                    230
                  ],
                  "depth": 4.827320098876953,
                  "warnings": []
                },
                {
                  "pixel": [
                    550,
                    230
                  ],
                  "depth": 4.826683044433594,
                  "warnings": []
                }
              ],
              "semantic_surface_check": "agent_and_human_review_required"
            },
            "lifted": {
              "R0": {
                "pixel": [
                  300,
                  230
                ],
                "xyz": [
                  -0.7661161492591627,
                  -0.2339636279768088,
                  4.8409647941589355
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 4.8409647941589355,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    300,
                    230
                  ],
                  "requested_pixel": [
                    300,
                    230
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.00019473536822763924,
                  "inverse_plane_residual": 0.000047985417852014846,
                  "center_to_median_relative": 0,
                  "quantiles": {
                    "min": 4.839081764221191,
                    "p10": 4.839508056640625,
                    "median": 4.8409647941589355,
                    "p90": 4.842052268981933,
                    "max": 4.8425188064575195
                  },
                  "mad": 0.0009427070617675781,
                  "std": 0.0010109033864932105,
                  "patch_origin": [
                    298,
                    228
                  ],
                  "patch_bounds": [
                    298,
                    228,
                    303,
                    233
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      4.839081764221191,
                      4.839195728302002,
                      4.839469909667969,
                      4.839691638946533,
                      4.839809894561768
                    ],
                    [
                      4.839565277099609,
                      4.839890003204346,
                      4.840160369873047,
                      4.840442657470703,
                      4.840549468994141
                    ],
                    [
                      4.840590476989746,
                      4.840780258178711,
                      4.8409647941589355,
                      4.841071605682373,
                      4.841282367706299
                    ],
                    [
                      4.841279029846191,
                      4.841483116149902,
                      4.841556072235107,
                      4.841660499572754,
                      4.84191370010376
                    ],
                    [
                      4.841907501220703,
                      4.842007637023926,
                      4.8420820236206055,
                      4.84229850769043,
                      4.8425188064575195
                    ]
                  ],
                  "horizontal_profile": [
                    4.840590476989746,
                    4.840780258178711,
                    4.8409647941589355,
                    4.841071605682373,
                    4.841282367706299
                  ],
                  "vertical_profile": [
                    4.839469909667969,
                    4.840160369873047,
                    4.8409647941589355,
                    4.841556072235107,
                    4.8420820236206055
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        298,
                        229
                      ],
                      "to": [
                        298,
                        230
                      ],
                      "depth_from": 4.839565277099609,
                      "depth_to": 4.840590476989746,
                      "absolute_jump": 0.0010251998901367188,
                      "relative_jump": 0.00021183718607699603
                    },
                    {
                      "from": [
                        299,
                        229
                      ],
                      "to": [
                        299,
                        230
                      ],
                      "depth_from": 4.839890003204346,
                      "depth_to": 4.840780258178711,
                      "absolute_jump": 0.0008902549743652344,
                      "relative_jump": 0.00018394115853373182
                    },
                    {
                      "from": [
                        300,
                        229
                      ],
                      "to": [
                        300,
                        230
                      ],
                      "depth_from": 4.840160369873047,
                      "depth_to": 4.8409647941589355,
                      "absolute_jump": 0.0008044242858886719,
                      "relative_jump": 0.0001661978580081162
                    },
                    {
                      "from": [
                        301,
                        228
                      ],
                      "to": [
                        301,
                        229
                      ],
                      "depth_from": 4.839691638946533,
                      "depth_to": 4.840442657470703,
                      "absolute_jump": 0.0007510185241699219,
                      "relative_jump": 0.00015517900316752367
                    },
                    {
                      "from": [
                        302,
                        228
                      ],
                      "to": [
                        302,
                        229
                      ],
                      "depth_from": 4.839809894561768,
                      "depth_to": 4.840549468994141,
                      "absolute_jump": 0.0007395744323730469,
                      "relative_jump": 0.00015281063688143344
                    },
                    {
                      "from": [
                        302,
                        229
                      ],
                      "to": [
                        302,
                        230
                      ],
                      "depth_from": 4.840549468994141,
                      "depth_to": 4.841282367706299,
                      "absolute_jump": 0.0007328987121582031,
                      "relative_jump": 0.00015140816488969764
                    },
                    {
                      "from": [
                        299,
                        230
                      ],
                      "to": [
                        299,
                        231
                      ],
                      "depth_from": 4.840780258178711,
                      "depth_to": 4.841483116149902,
                      "absolute_jump": 0.0007028579711914062,
                      "relative_jump": 0.00014519518212046433
                    },
                    {
                      "from": [
                        299,
                        228
                      ],
                      "to": [
                        299,
                        229
                      ],
                      "depth_from": 4.839195728302002,
                      "depth_to": 4.839890003204346,
                      "absolute_jump": 0.00069427490234375,
                      "relative_jump": 0.00014346906827580628
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 4.839081764221191,
                      "max": 4.8425188064575195,
                      "median": 4.8409647941589355,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              },
              "R1": {
                "pixel": [
                  550,
                  230
                ],
                "xyz": [
                  1.5231379394352054,
                  -0.2332733916041689,
                  4.826683044433594
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 4.826683044433594,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    550,
                    230
                  ],
                  "requested_pixel": [
                    550,
                    230
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.00020637626591932576,
                  "inverse_plane_residual": 0.000031107016832670625,
                  "center_to_median_relative": 0,
                  "quantiles": {
                    "min": 4.824570655822754,
                    "p10": 4.825360488891602,
                    "median": 4.826683044433594,
                    "p90": 4.828084278106689,
                    "max": 4.828592777252197
                  },
                  "mad": 0.0009961128234863281,
                  "std": 0.0010920699338620094,
                  "patch_origin": [
                    548,
                    228
                  ],
                  "patch_bounds": [
                    548,
                    228,
                    553,
                    233
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      4.825620651245117,
                      4.825523853302002,
                      4.825321197509766,
                      4.824950218200684,
                      4.824570655822754
                    ],
                    [
                      4.826291561126709,
                      4.826200485229492,
                      4.825994968414307,
                      4.825686931610107,
                      4.8254194259643555
                    ],
                    [
                      4.827056884765625,
                      4.8268961906433105,
                      4.826683044433594,
                      4.826460361480713,
                      4.82618522644043
                    ],
                    [
                      4.827718734741211,
                      4.827526092529297,
                      4.827324867248535,
                      4.827119827270508,
                      4.826894283294678
                    ],
                    [
                      4.828592777252197,
                      4.828479766845703,
                      4.828206539154053,
                      4.8279008865356445,
                      4.827685832977295
                    ]
                  ],
                  "horizontal_profile": [
                    4.827056884765625,
                    4.8268961906433105,
                    4.826683044433594,
                    4.826460361480713,
                    4.82618522644043
                  ],
                  "vertical_profile": [
                    4.825321197509766,
                    4.825994968414307,
                    4.826683044433594,
                    4.827324867248535,
                    4.828206539154053
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        549,
                        231
                      ],
                      "to": [
                        549,
                        232
                      ],
                      "depth_from": 4.827526092529297,
                      "depth_to": 4.828479766845703,
                      "absolute_jump": 0.00095367431640625,
                      "relative_jump": 0.0001975492826195351
                    },
                    {
                      "from": [
                        550,
                        231
                      ],
                      "to": [
                        550,
                        232
                      ],
                      "depth_from": 4.827324867248535,
                      "depth_to": 4.828206539154053,
                      "absolute_jump": 0.0008816719055175781,
                      "relative_jump": 0.00018264192482659884
                    },
                    {
                      "from": [
                        548,
                        231
                      ],
                      "to": [
                        548,
                        232
                      ],
                      "depth_from": 4.827718734741211,
                      "depth_to": 4.828592777252197,
                      "absolute_jump": 0.0008740425109863281,
                      "relative_jump": 0.00018104669286065627
                    },
                    {
                      "from": [
                        552,
                        228
                      ],
                      "to": [
                        552,
                        229
                      ],
                      "depth_from": 4.824570655822754,
                      "depth_to": 4.8254194259643555,
                      "absolute_jump": 0.0008487701416015625,
                      "relative_jump": 0.00017592656469383143
                    },
                    {
                      "from": [
                        552,
                        231
                      ],
                      "to": [
                        552,
                        232
                      ],
                      "depth_from": 4.826894283294678,
                      "depth_to": 4.827685832977295,
                      "absolute_jump": 0.0007915496826171875,
                      "relative_jump": 0.00016398736665036343
                    },
                    {
                      "from": [
                        551,
                        231
                      ],
                      "to": [
                        551,
                        232
                      ],
                      "depth_from": 4.827119827270508,
                      "depth_to": 4.8279008865356445,
                      "absolute_jump": 0.0007810592651367188,
                      "relative_jump": 0.0001618064794505771
                    },
                    {
                      "from": [
                        551,
                        229
                      ],
                      "to": [
                        551,
                        230
                      ],
                      "depth_from": 4.825686931610107,
                      "depth_to": 4.826460361480713,
                      "absolute_jump": 0.0007734298706054688,
                      "relative_jump": 0.0001602735282181704
                    },
                    {
                      "from": [
                        552,
                        229
                      ],
                      "to": [
                        552,
                        230
                      ],
                      "depth_from": 4.8254194259643555,
                      "depth_to": 4.82618522644043,
                      "absolute_jump": 0.0007658004760742188,
                      "relative_jump": 0.0001587013290396356
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 4.824570655822754,
                      "max": 4.828592777252197,
                      "median": 4.826683044433594,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              }
            },
            "warnings": [],
            "constructible": true
          },
          "note": "Use two points on the wall to define a scene-scale reference.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "measure_points",
          "seq": 10,
          "ok": true,
          "args": {
            "points": [
              {
                "id": "wall_below_painting",
                "pixel": [
                  396,
                  250
                ]
              }
            ]
          },
          "result": {
            "wall_below_painting": {
              "pixel": [
                396,
                250
              ],
              "xyz": [
                0.11510590447953119,
                -0.05064660090037961,
                4.858602523803711
              ],
              "quality": {
                "policy": "center-pixel depth sampling",
                "depth": 4.858602523803711,
                "depth_source": "center_sample",
                "sample_pixel": [
                  396,
                  250
                ],
                "requested_pixel": [
                  396,
                  250
                ],
                "depth_available": true,
                "quality_is_advisory": true,
                "warnings": [],
                "sample_count": 25,
                "patch_sample_count": 25,
                "invalid_count": 0,
                "valid_fraction": 1,
                "neighborhood_clipped": false,
                "inlier_count": 25,
                "relative_mad": 0.00012002872052720776,
                "inverse_plane_residual": 0.00005394374385284365,
                "center_to_median_relative": 0,
                "quantiles": {
                  "min": 4.857223987579346,
                  "p10": 4.857326316833496,
                  "median": 4.858602523803711,
                  "p90": 4.85930871963501,
                  "max": 4.859789848327637
                },
                "mad": 0.0005831718444824219,
                "std": 0.0007397986388862145,
                "patch_origin": [
                  394,
                  248
                ],
                "patch_bounds": [
                  394,
                  248,
                  399,
                  253
                ],
                "radius": 2,
                "patch_depth": [
                  [
                    4.857504844665527,
                    4.857387542724609,
                    4.857223987579346,
                    4.857285499572754,
                    4.857266426086426
                  ],
                  [
                    4.858310222625732,
                    4.858229160308838,
                    4.8580193519592285,
                    4.858021259307861,
                    4.857870578765869
                  ],
                  [
                    4.8589396476745605,
                    4.858785629272461,
                    4.858602523803711,
                    4.8585710525512695,
                    4.858256816864014
                  ],
                  [
                    4.859260082244873,
                    4.859187126159668,
                    4.858871936798096,
                    4.858782768249512,
                    4.858607769012451
                  ],
                  [
                    4.859789848327637,
                    4.859549045562744,
                    4.859341144561768,
                    4.8592047691345215,
                    4.859029769897461
                  ]
                ],
                "horizontal_profile": [
                  4.8589396476745605,
                  4.858785629272461,
                  4.858602523803711,
                  4.8585710525512695,
                  4.858256816864014
                ],
                "vertical_profile": [
                  4.857223987579346,
                  4.8580193519592285,
                  4.858602523803711,
                  4.858871936798096,
                  4.859341144561768
                ],
                "largest_neighbor_jumps": [
                  {
                    "from": [
                      395,
                      248
                    ],
                    "to": [
                      395,
                      249
                    ],
                    "depth_from": 4.857387542724609,
                    "depth_to": 4.858229160308838,
                    "absolute_jump": 0.0008416175842285156,
                    "relative_jump": 0.0001732654800190052
                  },
                  {
                    "from": [
                      394,
                      248
                    ],
                    "to": [
                      394,
                      249
                    ],
                    "depth_from": 4.857504844665527,
                    "depth_to": 4.858310222625732,
                    "absolute_jump": 0.0008053779602050781,
                    "relative_jump": 0.00016580075284732608
                  },
                  {
                    "from": [
                      396,
                      248
                    ],
                    "to": [
                      396,
                      249
                    ],
                    "depth_from": 4.857223987579346,
                    "depth_to": 4.8580193519592285,
                    "absolute_jump": 0.0007953643798828125,
                    "relative_jump": 0.00016374875482717683
                  },
                  {
                    "from": [
                      397,
                      248
                    ],
                    "to": [
                      397,
                      249
                    ],
                    "depth_from": 4.857285499572754,
                    "depth_to": 4.858021259307861,
                    "absolute_jump": 0.0007357597351074219,
                    "relative_jump": 0.000151475496997683
                  },
                  {
                    "from": [
                      394,
                      249
                    ],
                    "to": [
                      394,
                      250
                    ],
                    "depth_from": 4.858310222625732,
                    "depth_to": 4.8589396476745605,
                    "absolute_jump": 0.000629425048828125,
                    "relative_jump": 0.0001295563724804598
                  },
                  {
                    "from": [
                      398,
                      248
                    ],
                    "to": [
                      398,
                      249
                    ],
                    "depth_from": 4.857266426086426,
                    "depth_to": 4.857870578765869,
                    "absolute_jump": 0.0006041526794433594,
                    "relative_jump": 0.00012438121083881628
                  },
                  {
                    "from": [
                      396,
                      249
                    ],
                    "to": [
                      396,
                      250
                    ],
                    "depth_from": 4.8580193519592285,
                    "depth_to": 4.858602523803711,
                    "absolute_jump": 0.0005831718444824219,
                    "relative_jump": 0.00012004312915040776
                  },
                  {
                    "from": [
                      395,
                      249
                    ],
                    "to": [
                      395,
                      250
                    ],
                    "depth_from": 4.858229160308838,
                    "depth_to": 4.858785629272461,
                    "absolute_jump": 0.0005564689636230469,
                    "relative_jump": 0.00011454152228333175
                  }
                ],
                "depth_groups": [
                  {
                    "count": 25,
                    "min": 4.857223987579346,
                    "max": 4.859789848327637,
                    "median": 4.858602523803711,
                    "contains_center": true
                  }
                ],
                "confidence": null
              }
            }
          },
          "note": "Sample the visible wall directly below the painting center as the destination proxy.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "wall_below_painting": [
              396,
              250
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "measure_relation",
          "seq": 13,
          "ok": true,
          "args": {
            "id": "move_distance",
            "start": "sofa_back_middle",
            "end": "wall_below_painting"
          },
          "result": {
            "vector": [
              1.0250973105615702,
              -0.08481010276342646,
              1.5812478065490723
            ],
            "distance": 1.8863620743026932,
            "stored_scalar": 1.8863620743026932
          },
          "note": "Measure the vector from the sofa-back midpoint to the wall proxy. It combines backward and sideways motion.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "wall_below_painting": [
              396,
              250
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ],
            "measurement": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "calculate",
          "seq": 16,
          "ok": true,
          "args": {
            "id": "move_ratio",
            "expression": "move_distance / wall_unit"
          },
          "result": {
            "id": "move_ratio",
            "value": 0.8239912249913508
          },
          "note": "Divide the 3D displacement by the measured wall reference to obtain the ruler ratio.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "wall_below_painting": [
              396,
              250
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ],
            "measurement": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ]
          },
          "region": null,
          "images": [],
          "variables": {
            "move_distance": 1.8863620743026932,
            "wall_unit": 2.2892987414064923
          }
        },
        {
          "tool": "preview_edit",
          "seq": 19,
          "ok": true,
          "args": {
            "id": "center_sofa",
            "kind": "move",
            "mode": "ruler",
            "object_id": "sofa",
            "reference_id": "wall_unit",
            "A": [
              237,
              261
            ],
            "B": [
              396,
              250
            ],
            "P": [
              237,
              261
            ],
            "M": [
              230,
              360
            ],
            "length_ratio": "move_ratio",
            "anchor_fraction": 0,
            "description": "Move sofa back and right, bringing the visible backrest midpoint to the wall below the painting midpoint.",
            "edit_prompt": "Move the entire blue sofa back against the wall and center it directly beneath the painting, keeping its feet on the floor. Preserve its size, orientation, cushions, pillows and throw, and leave the painting, lamp, window and room unchanged."
          },
          "result": {
            "id": "center_sofa",
            "object_id": "sofa",
            "kind": "move",
            "mode": "ruler",
            "description": "Move sofa back and right, bringing the visible backrest midpoint to the wall below the painting midpoint.",
            "ruler": {
              "controls": {
                "A": [
                  237,
                  261
                ],
                "B": [
                  396,
                  250
                ],
                "P": [
                  237,
                  261
                ],
                "R0": [
                  300,
                  230
                ],
                "R1": [
                  550,
                  230
                ]
              },
              "anchor_fraction": 0,
              "target_length_ratio_d": 0.8239912249913508,
              "reference_length": 2.2892987414064923,
              "length": 1.8863620743026932,
              "direction": [
                0.5434255302977847,
                -0.044959609779462464,
                0.8382525433955151
              ],
              "endpoints": [
                [
                  -0.9099914060820389,
                  0.03416350186304684,
                  3.2773547172546387
                ],
                [
                  0.11510590447953128,
                  -0.05064660090037962,
                  4.858602523803711
                ]
              ],
              "midpoint": [
                -0.3974427508012538,
                -0.008241549518666388,
                4.067978620529175
              ],
              "target_pixels": [
                [
                  237,
                  261
                ],
                [
                  396,
                  250
                ]
              ],
              "lifted": {
                "R0": {
                  "pixel": [
                    300,
                    230
                  ],
                  "xyz": [
                    -0.7661161492591627,
                    -0.2339636279768088,
                    4.8409647941589355
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 4.8409647941589355,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      300,
                      230
                    ],
                    "requested_pixel": [
                      300,
                      230
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.00019473536822763924,
                    "inverse_plane_residual": 0.000047985417852014846,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 4.839081764221191,
                      "p10": 4.839508056640625,
                      "median": 4.8409647941589355,
                      "p90": 4.842052268981933,
                      "max": 4.8425188064575195
                    },
                    "mad": 0.0009427070617675781,
                    "std": 0.0010109033864932105,
                    "patch_origin": [
                      298,
                      228
                    ],
                    "patch_bounds": [
                      298,
                      228,
                      303,
                      233
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        4.839081764221191,
                        4.839195728302002,
                        4.839469909667969,
                        4.839691638946533,
                        4.839809894561768
                      ],
                      [
                        4.839565277099609,
                        4.839890003204346,
                        4.840160369873047,
                        4.840442657470703,
                        4.840549468994141
                      ],
                      [
                        4.840590476989746,
                        4.840780258178711,
                        4.8409647941589355,
                        4.841071605682373,
                        4.841282367706299
                      ],
                      [
                        4.841279029846191,
                        4.841483116149902,
                        4.841556072235107,
                        4.841660499572754,
                        4.84191370010376
                      ],
                      [
                        4.841907501220703,
                        4.842007637023926,
                        4.8420820236206055,
                        4.84229850769043,
                        4.8425188064575195
                      ]
                    ],
                    "horizontal_profile": [
                      4.840590476989746,
                      4.840780258178711,
                      4.8409647941589355,
                      4.841071605682373,
                      4.841282367706299
                    ],
                    "vertical_profile": [
                      4.839469909667969,
                      4.840160369873047,
                      4.8409647941589355,
                      4.841556072235107,
                      4.8420820236206055
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          298,
                          229
                        ],
                        "to": [
                          298,
                          230
                        ],
                        "depth_from": 4.839565277099609,
                        "depth_to": 4.840590476989746,
                        "absolute_jump": 0.0010251998901367188,
                        "relative_jump": 0.00021183718607699603
                      },
                      {
                        "from": [
                          299,
                          229
                        ],
                        "to": [
                          299,
                          230
                        ],
                        "depth_from": 4.839890003204346,
                        "depth_to": 4.840780258178711,
                        "absolute_jump": 0.0008902549743652344,
                        "relative_jump": 0.00018394115853373182
                      },
                      {
                        "from": [
                          300,
                          229
                        ],
                        "to": [
                          300,
                          230
                        ],
                        "depth_from": 4.840160369873047,
                        "depth_to": 4.8409647941589355,
                        "absolute_jump": 0.0008044242858886719,
                        "relative_jump": 0.0001661978580081162
                      },
                      {
                        "from": [
                          301,
                          228
                        ],
                        "to": [
                          301,
                          229
                        ],
                        "depth_from": 4.839691638946533,
                        "depth_to": 4.840442657470703,
                        "absolute_jump": 0.0007510185241699219,
                        "relative_jump": 0.00015517900316752367
                      },
                      {
                        "from": [
                          302,
                          228
                        ],
                        "to": [
                          302,
                          229
                        ],
                        "depth_from": 4.839809894561768,
                        "depth_to": 4.840549468994141,
                        "absolute_jump": 0.0007395744323730469,
                        "relative_jump": 0.00015281063688143344
                      },
                      {
                        "from": [
                          302,
                          229
                        ],
                        "to": [
                          302,
                          230
                        ],
                        "depth_from": 4.840549468994141,
                        "depth_to": 4.841282367706299,
                        "absolute_jump": 0.0007328987121582031,
                        "relative_jump": 0.00015140816488969764
                      },
                      {
                        "from": [
                          299,
                          230
                        ],
                        "to": [
                          299,
                          231
                        ],
                        "depth_from": 4.840780258178711,
                        "depth_to": 4.841483116149902,
                        "absolute_jump": 0.0007028579711914062,
                        "relative_jump": 0.00014519518212046433
                      },
                      {
                        "from": [
                          299,
                          228
                        ],
                        "to": [
                          299,
                          229
                        ],
                        "depth_from": 4.839195728302002,
                        "depth_to": 4.839890003204346,
                        "absolute_jump": 0.00069427490234375,
                        "relative_jump": 0.00014346906827580628
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 4.839081764221191,
                        "max": 4.8425188064575195,
                        "median": 4.8409647941589355,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "R1": {
                  "pixel": [
                    550,
                    230
                  ],
                  "xyz": [
                    1.5231379394352054,
                    -0.2332733916041689,
                    4.826683044433594
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 4.826683044433594,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      550,
                      230
                    ],
                    "requested_pixel": [
                      550,
                      230
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.00020637626591932576,
                    "inverse_plane_residual": 0.000031107016832670625,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 4.824570655822754,
                      "p10": 4.825360488891602,
                      "median": 4.826683044433594,
                      "p90": 4.828084278106689,
                      "max": 4.828592777252197
                    },
                    "mad": 0.0009961128234863281,
                    "std": 0.0010920699338620094,
                    "patch_origin": [
                      548,
                      228
                    ],
                    "patch_bounds": [
                      548,
                      228,
                      553,
                      233
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        4.825620651245117,
                        4.825523853302002,
                        4.825321197509766,
                        4.824950218200684,
                        4.824570655822754
                      ],
                      [
                        4.826291561126709,
                        4.826200485229492,
                        4.825994968414307,
                        4.825686931610107,
                        4.8254194259643555
                      ],
                      [
                        4.827056884765625,
                        4.8268961906433105,
                        4.826683044433594,
                        4.826460361480713,
                        4.82618522644043
                      ],
                      [
                        4.827718734741211,
                        4.827526092529297,
                        4.827324867248535,
                        4.827119827270508,
                        4.826894283294678
                      ],
                      [
                        4.828592777252197,
                        4.828479766845703,
                        4.828206539154053,
                        4.8279008865356445,
                        4.827685832977295
                      ]
                    ],
                    "horizontal_profile": [
                      4.827056884765625,
                      4.8268961906433105,
                      4.826683044433594,
                      4.826460361480713,
                      4.82618522644043
                    ],
                    "vertical_profile": [
                      4.825321197509766,
                      4.825994968414307,
                      4.826683044433594,
                      4.827324867248535,
                      4.828206539154053
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          549,
                          231
                        ],
                        "to": [
                          549,
                          232
                        ],
                        "depth_from": 4.827526092529297,
                        "depth_to": 4.828479766845703,
                        "absolute_jump": 0.00095367431640625,
                        "relative_jump": 0.0001975492826195351
                      },
                      {
                        "from": [
                          550,
                          231
                        ],
                        "to": [
                          550,
                          232
                        ],
                        "depth_from": 4.827324867248535,
                        "depth_to": 4.828206539154053,
                        "absolute_jump": 0.0008816719055175781,
                        "relative_jump": 0.00018264192482659884
                      },
                      {
                        "from": [
                          548,
                          231
                        ],
                        "to": [
                          548,
                          232
                        ],
                        "depth_from": 4.827718734741211,
                        "depth_to": 4.828592777252197,
                        "absolute_jump": 0.0008740425109863281,
                        "relative_jump": 0.00018104669286065627
                      },
                      {
                        "from": [
                          552,
                          228
                        ],
                        "to": [
                          552,
                          229
                        ],
                        "depth_from": 4.824570655822754,
                        "depth_to": 4.8254194259643555,
                        "absolute_jump": 0.0008487701416015625,
                        "relative_jump": 0.00017592656469383143
                      },
                      {
                        "from": [
                          552,
                          231
                        ],
                        "to": [
                          552,
                          232
                        ],
                        "depth_from": 4.826894283294678,
                        "depth_to": 4.827685832977295,
                        "absolute_jump": 0.0007915496826171875,
                        "relative_jump": 0.00016398736665036343
                      },
                      {
                        "from": [
                          551,
                          231
                        ],
                        "to": [
                          551,
                          232
                        ],
                        "depth_from": 4.827119827270508,
                        "depth_to": 4.8279008865356445,
                        "absolute_jump": 0.0007810592651367188,
                        "relative_jump": 0.0001618064794505771
                      },
                      {
                        "from": [
                          551,
                          229
                        ],
                        "to": [
                          551,
                          230
                        ],
                        "depth_from": 4.825686931610107,
                        "depth_to": 4.826460361480713,
                        "absolute_jump": 0.0007734298706054688,
                        "relative_jump": 0.0001602735282181704
                      },
                      {
                        "from": [
                          552,
                          229
                        ],
                        "to": [
                          552,
                          230
                        ],
                        "depth_from": 4.8254194259643555,
                        "depth_to": 4.82618522644043,
                        "absolute_jump": 0.0007658004760742188,
                        "relative_jump": 0.0001587013290396356
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 4.824570655822754,
                        "max": 4.828592777252197,
                        "median": 4.826683044433594,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "A": {
                  "pixel": [
                    237,
                    261
                  ],
                  "xyz": [
                    -0.9099914060820389,
                    0.03416350186304684,
                    3.2773547172546387
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.2773547172546387,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      237,
                      261
                    ],
                    "requested_pixel": [
                      237,
                      261
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.005394354899840844,
                    "inverse_plane_residual": 0.0010691678623725883,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 3.2564711570739746,
                      "p10": 3.258771276473999,
                      "median": 3.2773547172546387,
                      "p90": 3.3034385204315186,
                      "max": 3.307305335998535
                    },
                    "mad": 0.017679214477539062,
                    "std": 0.017015844207153727,
                    "patch_origin": [
                      235,
                      259
                    ],
                    "patch_bounds": [
                      235,
                      259,
                      240,
                      264
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.2981839179992676,
                        3.301349401473999,
                        3.3048312664031982,
                        3.306989908218384,
                        3.307305335998535
                      ],
                      [
                        3.2906484603881836,
                        3.294023275375366,
                        3.2955548763275146,
                        3.2950339317321777,
                        3.295680284500122
                      ],
                      [
                        3.2761244773864746,
                        3.276324987411499,
                        3.2773547172546387,
                        3.2800333499908447,
                        3.2816162109375
                      ],
                      [
                        3.263324499130249,
                        3.2648470401763916,
                        3.266587018966675,
                        3.2686569690704346,
                        3.269524574279785
                      ],
                      [
                        3.2564711570739746,
                        3.2576751708984375,
                        3.2586963176727295,
                        3.2588837146759033,
                        3.2594404220581055
                      ]
                    ],
                    "horizontal_profile": [
                      3.2761244773864746,
                      3.276324987411499,
                      3.2773547172546387,
                      3.2800333499908447,
                      3.2816162109375
                    ],
                    "vertical_profile": [
                      3.3048312664031982,
                      3.2955548763275146,
                      3.2773547172546387,
                      3.266587018966675,
                      3.2586963176727295
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          237,
                          260
                        ],
                        "to": [
                          237,
                          261
                        ],
                        "depth_from": 3.2955548763275146,
                        "depth_to": 3.2773547172546387,
                        "absolute_jump": 0.018200159072875977,
                        "relative_jump": 0.005553307665189752
                      },
                      {
                        "from": [
                          236,
                          260
                        ],
                        "to": [
                          236,
                          261
                        ],
                        "depth_from": 3.294023275375366,
                        "depth_to": 3.276324987411499,
                        "absolute_jump": 0.017698287963867188,
                        "relative_jump": 0.0054018719241432575
                      },
                      {
                        "from": [
                          238,
                          260
                        ],
                        "to": [
                          238,
                          261
                        ],
                        "depth_from": 3.2950339317321777,
                        "depth_to": 3.2800333499908447,
                        "absolute_jump": 0.015000581741333008,
                        "relative_jump": 0.004573301592002068
                      },
                      {
                        "from": [
                          235,
                          260
                        ],
                        "to": [
                          235,
                          261
                        ],
                        "depth_from": 3.2906484603881836,
                        "depth_to": 3.2761244773864746,
                        "absolute_jump": 0.014523983001708984,
                        "relative_jump": 0.004433281794376592
                      },
                      {
                        "from": [
                          239,
                          260
                        ],
                        "to": [
                          239,
                          261
                        ],
                        "depth_from": 3.295680284500122,
                        "depth_to": 3.2816162109375,
                        "absolute_jump": 0.01406407356262207,
                        "relative_jump": 0.004285715531190715
                      },
                      {
                        "from": [
                          235,
                          261
                        ],
                        "to": [
                          235,
                          262
                        ],
                        "depth_from": 3.2761244773864746,
                        "depth_to": 3.263324499130249,
                        "absolute_jump": 0.012799978256225586,
                        "relative_jump": 0.003922373720307948
                      },
                      {
                        "from": [
                          239,
                          261
                        ],
                        "to": [
                          239,
                          262
                        ],
                        "depth_from": 3.2816162109375,
                        "depth_to": 3.269524574279785,
                        "absolute_jump": 0.012091636657714844,
                        "relative_jump": 0.0036982859076318164
                      },
                      {
                        "from": [
                          238,
                          259
                        ],
                        "to": [
                          238,
                          260
                        ],
                        "depth_from": 3.306989908218384,
                        "depth_to": 3.2950339317321777,
                        "absolute_jump": 0.011955976486206055,
                        "relative_jump": 0.003628483570705105
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.2564711570739746,
                        "max": 3.307305335998535,
                        "median": 3.2773547172546387,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "B": {
                  "pixel": [
                    396,
                    250
                  ],
                  "xyz": [
                    0.11510590447953119,
                    -0.05064660090037961,
                    4.858602523803711
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 4.858602523803711,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      396,
                      250
                    ],
                    "requested_pixel": [
                      396,
                      250
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.00012002872052720776,
                    "inverse_plane_residual": 0.00005394374385284365,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 4.857223987579346,
                      "p10": 4.857326316833496,
                      "median": 4.858602523803711,
                      "p90": 4.85930871963501,
                      "max": 4.859789848327637
                    },
                    "mad": 0.0005831718444824219,
                    "std": 0.0007397986388862145,
                    "patch_origin": [
                      394,
                      248
                    ],
                    "patch_bounds": [
                      394,
                      248,
                      399,
                      253
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        4.857504844665527,
                        4.857387542724609,
                        4.857223987579346,
                        4.857285499572754,
                        4.857266426086426
                      ],
                      [
                        4.858310222625732,
                        4.858229160308838,
                        4.8580193519592285,
                        4.858021259307861,
                        4.857870578765869
                      ],
                      [
                        4.8589396476745605,
                        4.858785629272461,
                        4.858602523803711,
                        4.8585710525512695,
                        4.858256816864014
                      ],
                      [
                        4.859260082244873,
                        4.859187126159668,
                        4.858871936798096,
                        4.858782768249512,
                        4.858607769012451
                      ],
                      [
                        4.859789848327637,
                        4.859549045562744,
                        4.859341144561768,
                        4.8592047691345215,
                        4.859029769897461
                      ]
                    ],
                    "horizontal_profile": [
                      4.8589396476745605,
                      4.858785629272461,
                      4.858602523803711,
                      4.8585710525512695,
                      4.858256816864014
                    ],
                    "vertical_profile": [
                      4.857223987579346,
                      4.8580193519592285,
                      4.858602523803711,
                      4.858871936798096,
                      4.859341144561768
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          395,
                          248
                        ],
                        "to": [
                          395,
                          249
                        ],
                        "depth_from": 4.857387542724609,
                        "depth_to": 4.858229160308838,
                        "absolute_jump": 0.0008416175842285156,
                        "relative_jump": 0.0001732654800190052
                      },
                      {
                        "from": [
                          394,
                          248
                        ],
                        "to": [
                          394,
                          249
                        ],
                        "depth_from": 4.857504844665527,
                        "depth_to": 4.858310222625732,
                        "absolute_jump": 0.0008053779602050781,
                        "relative_jump": 0.00016580075284732608
                      },
                      {
                        "from": [
                          396,
                          248
                        ],
                        "to": [
                          396,
                          249
                        ],
                        "depth_from": 4.857223987579346,
                        "depth_to": 4.8580193519592285,
                        "absolute_jump": 0.0007953643798828125,
                        "relative_jump": 0.00016374875482717683
                      },
                      {
                        "from": [
                          397,
                          248
                        ],
                        "to": [
                          397,
                          249
                        ],
                        "depth_from": 4.857285499572754,
                        "depth_to": 4.858021259307861,
                        "absolute_jump": 0.0007357597351074219,
                        "relative_jump": 0.000151475496997683
                      },
                      {
                        "from": [
                          394,
                          249
                        ],
                        "to": [
                          394,
                          250
                        ],
                        "depth_from": 4.858310222625732,
                        "depth_to": 4.8589396476745605,
                        "absolute_jump": 0.000629425048828125,
                        "relative_jump": 0.0001295563724804598
                      },
                      {
                        "from": [
                          398,
                          248
                        ],
                        "to": [
                          398,
                          249
                        ],
                        "depth_from": 4.857266426086426,
                        "depth_to": 4.857870578765869,
                        "absolute_jump": 0.0006041526794433594,
                        "relative_jump": 0.00012438121083881628
                      },
                      {
                        "from": [
                          396,
                          249
                        ],
                        "to": [
                          396,
                          250
                        ],
                        "depth_from": 4.8580193519592285,
                        "depth_to": 4.858602523803711,
                        "absolute_jump": 0.0005831718444824219,
                        "relative_jump": 0.00012004312915040776
                      },
                      {
                        "from": [
                          395,
                          249
                        ],
                        "to": [
                          395,
                          250
                        ],
                        "depth_from": 4.858229160308838,
                        "depth_to": 4.858785629272461,
                        "absolute_jump": 0.0005564689636230469,
                        "relative_jump": 0.00011454152228333175
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 4.857223987579346,
                        "max": 4.859789848327637,
                        "median": 4.858602523803711,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "P": {
                  "pixel": [
                    237,
                    261
                  ],
                  "xyz": [
                    -0.9099914060820389,
                    0.03416350186304684,
                    3.2773547172546387
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.2773547172546387,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      237,
                      261
                    ],
                    "requested_pixel": [
                      237,
                      261
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.005394354899840844,
                    "inverse_plane_residual": 0.0010691678623725883,
                    "center_to_median_relative": 0,
                    "quantiles": {
                      "min": 3.2564711570739746,
                      "p10": 3.258771276473999,
                      "median": 3.2773547172546387,
                      "p90": 3.3034385204315186,
                      "max": 3.307305335998535
                    },
                    "mad": 0.017679214477539062,
                    "std": 0.017015844207153727,
                    "patch_origin": [
                      235,
                      259
                    ],
                    "patch_bounds": [
                      235,
                      259,
                      240,
                      264
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.2981839179992676,
                        3.301349401473999,
                        3.3048312664031982,
                        3.306989908218384,
                        3.307305335998535
                      ],
                      [
                        3.2906484603881836,
                        3.294023275375366,
                        3.2955548763275146,
                        3.2950339317321777,
                        3.295680284500122
                      ],
                      [
                        3.2761244773864746,
                        3.276324987411499,
                        3.2773547172546387,
                        3.2800333499908447,
                        3.2816162109375
                      ],
                      [
                        3.263324499130249,
                        3.2648470401763916,
                        3.266587018966675,
                        3.2686569690704346,
                        3.269524574279785
                      ],
                      [
                        3.2564711570739746,
                        3.2576751708984375,
                        3.2586963176727295,
                        3.2588837146759033,
                        3.2594404220581055
                      ]
                    ],
                    "horizontal_profile": [
                      3.2761244773864746,
                      3.276324987411499,
                      3.2773547172546387,
                      3.2800333499908447,
                      3.2816162109375
                    ],
                    "vertical_profile": [
                      3.3048312664031982,
                      3.2955548763275146,
                      3.2773547172546387,
                      3.266587018966675,
                      3.2586963176727295
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          237,
                          260
                        ],
                        "to": [
                          237,
                          261
                        ],
                        "depth_from": 3.2955548763275146,
                        "depth_to": 3.2773547172546387,
                        "absolute_jump": 0.018200159072875977,
                        "relative_jump": 0.005553307665189752
                      },
                      {
                        "from": [
                          236,
                          260
                        ],
                        "to": [
                          236,
                          261
                        ],
                        "depth_from": 3.294023275375366,
                        "depth_to": 3.276324987411499,
                        "absolute_jump": 0.017698287963867188,
                        "relative_jump": 0.0054018719241432575
                      },
                      {
                        "from": [
                          238,
                          260
                        ],
                        "to": [
                          238,
                          261
                        ],
                        "depth_from": 3.2950339317321777,
                        "depth_to": 3.2800333499908447,
                        "absolute_jump": 0.015000581741333008,
                        "relative_jump": 0.004573301592002068
                      },
                      {
                        "from": [
                          235,
                          260
                        ],
                        "to": [
                          235,
                          261
                        ],
                        "depth_from": 3.2906484603881836,
                        "depth_to": 3.2761244773864746,
                        "absolute_jump": 0.014523983001708984,
                        "relative_jump": 0.004433281794376592
                      },
                      {
                        "from": [
                          239,
                          260
                        ],
                        "to": [
                          239,
                          261
                        ],
                        "depth_from": 3.295680284500122,
                        "depth_to": 3.2816162109375,
                        "absolute_jump": 0.01406407356262207,
                        "relative_jump": 0.004285715531190715
                      },
                      {
                        "from": [
                          235,
                          261
                        ],
                        "to": [
                          235,
                          262
                        ],
                        "depth_from": 3.2761244773864746,
                        "depth_to": 3.263324499130249,
                        "absolute_jump": 0.012799978256225586,
                        "relative_jump": 0.003922373720307948
                      },
                      {
                        "from": [
                          239,
                          261
                        ],
                        "to": [
                          239,
                          262
                        ],
                        "depth_from": 3.2816162109375,
                        "depth_to": 3.269524574279785,
                        "absolute_jump": 0.012091636657714844,
                        "relative_jump": 0.0036982859076318164
                      },
                      {
                        "from": [
                          238,
                          259
                        ],
                        "to": [
                          238,
                          260
                        ],
                        "depth_from": 3.306989908218384,
                        "depth_to": 3.2950339317321777,
                        "absolute_jump": 0.011955976486206055,
                        "relative_jump": 0.003628483570705105
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.2564711570739746,
                        "max": 3.307305335998535,
                        "median": 3.2773547172546387,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                }
              },
              "segment_quality": {
                "reference": {
                  "sample_count": 63,
                  "valid_sample_count": 63,
                  "relative_line_residual": 0.006178482610625644,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "profile": [
                    {
                      "pixel": [
                        300,
                        230
                      ],
                      "depth": 4.8409647941589355,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        304.03225806451616,
                        230
                      ],
                      "depth": 4.841809272766113,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        308.06451612903226,
                        230
                      ],
                      "depth": 4.842735767364502,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        312.0967741935484,
                        230
                      ],
                      "depth": 4.843543529510498,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        316.1290322580645,
                        230
                      ],
                      "depth": 4.844308376312256,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        320.16129032258067,
                        230
                      ],
                      "depth": 4.844769477844238,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        324.19354838709677,
                        230
                      ],
                      "depth": 4.845451831817627,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        328.2258064516129,
                        230
                      ],
                      "depth": 4.846648216247559,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        332.258064516129,
                        230
                      ],
                      "depth": 4.8470635414123535,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        336.2903225806452,
                        230
                      ],
                      "depth": 4.847266674041748,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        340.3225806451613,
                        230
                      ],
                      "depth": 4.847599506378174,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        344.35483870967744,
                        230
                      ],
                      "depth": 4.8484625816345215,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        348.38709677419354,
                        230
                      ],
                      "depth": 4.8492889404296875,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        352.4193548387097,
                        230
                      ],
                      "depth": 4.8495659828186035,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        356.4516129032258,
                        230
                      ],
                      "depth": 4.85009241104126,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        360.48387096774195,
                        230
                      ],
                      "depth": 4.850288391113281,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        364.51612903225805,
                        230
                      ],
                      "depth": 4.849998474121094,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        368.5483870967742,
                        230
                      ],
                      "depth": 4.850309371948242,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        372.58064516129036,
                        230
                      ],
                      "depth": 4.849841117858887,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        376.61290322580646,
                        230
                      ],
                      "depth": 4.849528789520264,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        380.64516129032256,
                        230
                      ],
                      "depth": 4.849778652191162,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        384.6774193548387,
                        230
                      ],
                      "depth": 4.850245952606201,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        388.7096774193549,
                        230
                      ],
                      "depth": 4.849924087524414,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        392.741935483871,
                        230
                      ],
                      "depth": 4.848911285400391,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        396.7741935483871,
                        230
                      ],
                      "depth": 4.8486480712890625,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        400.80645161290323,
                        230
                      ],
                      "depth": 4.848077297210693,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        404.8387096774194,
                        230
                      ],
                      "depth": 4.847421646118164,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        408.8709677419355,
                        230
                      ],
                      "depth": 4.846517086029053,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        412.9032258064516,
                        230
                      ],
                      "depth": 4.845477104187012,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        416.93548387096774,
                        230
                      ],
                      "depth": 4.845128536224365,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        420.9677419354839,
                        230
                      ],
                      "depth": 4.8447771072387695,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        425,
                        230
                      ],
                      "depth": 4.844428062438965,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        429.0322580645161,
                        230
                      ],
                      "depth": 4.843554973602295,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        433.06451612903226,
                        230
                      ],
                      "depth": 4.843528747558594,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        437.0967741935484,
                        230
                      ],
                      "depth": 4.84378719329834,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        441.1290322580645,
                        230
                      ],
                      "depth": 4.843061923980713,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        445.16129032258067,
                        230
                      ],
                      "depth": 4.84290885925293,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        449.19354838709677,
                        230
                      ],
                      "depth": 4.842525482177734,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        453.2258064516129,
                        230
                      ],
                      "depth": 4.841768741607666,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        457.258064516129,
                        230
                      ],
                      "depth": 4.84133243560791,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        461.2903225806451,
                        230
                      ],
                      "depth": 4.840665817260742,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        465.3225806451613,
                        230
                      ],
                      "depth": 4.839687824249268,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        469.35483870967744,
                        230
                      ],
                      "depth": 4.839447975158691,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        473.38709677419354,
                        230
                      ],
                      "depth": 4.838994979858398,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        477.4193548387097,
                        230
                      ],
                      "depth": 4.837958812713623,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        481.45161290322585,
                        230
                      ],
                      "depth": 4.837095737457275,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        485.48387096774195,
                        230
                      ],
                      "depth": 4.836741924285889,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        489.51612903225805,
                        230
                      ],
                      "depth": 4.836588382720947,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        493.54838709677415,
                        230
                      ],
                      "depth": 4.835763454437256,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        497.5806451612903,
                        230
                      ],
                      "depth": 4.835316181182861,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        501.61290322580646,
                        230
                      ],
                      "depth": 4.834854602813721,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        505.64516129032256,
                        230
                      ],
                      "depth": 4.834587097167969,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        509.6774193548387,
                        230
                      ],
                      "depth": 4.833869457244873,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        513.7096774193549,
                        230
                      ],
                      "depth": 4.832862854003906,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        517.741935483871,
                        230
                      ],
                      "depth": 4.832140922546387,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        521.7741935483871,
                        230
                      ],
                      "depth": 4.8315019607543945,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        525.8064516129032,
                        230
                      ],
                      "depth": 4.83082914352417,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        529.8387096774193,
                        230
                      ],
                      "depth": 4.830672264099121,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        533.8709677419355,
                        230
                      ],
                      "depth": 4.829738140106201,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        537.9032258064516,
                        230
                      ],
                      "depth": 4.8292236328125,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        541.9354838709678,
                        230
                      ],
                      "depth": 4.828075408935547,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        545.9677419354839,
                        230
                      ],
                      "depth": 4.827320098876953,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        550,
                        230
                      ],
                      "depth": 4.826683044433594,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                },
                "direction": {
                  "sample_count": 40,
                  "valid_sample_count": 40,
                  "relative_line_residual": 0.46473434550747295,
                  "quality_is_advisory": true,
                  "warnings": [
                    {
                      "code": "segment_noncollinearity",
                      "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                      "severity": "warning",
                      "relative_line_residual": 0.46473434550747295
                    }
                  ],
                  "profile": [
                    {
                      "pixel": [
                        237,
                        261
                      ],
                      "depth": 3.2773547172546387,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        241.07692307692307,
                        260.71794871794873
                      ],
                      "depth": 3.28183913230896,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        245.15384615384616,
                        260.43589743589746
                      ],
                      "depth": 3.2943532466888428,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        249.23076923076923,
                        260.15384615384613
                      ],
                      "depth": 3.293025493621826,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        253.30769230769232,
                        259.87179487179486
                      ],
                      "depth": 3.2961487770080566,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        257.38461538461536,
                        259.5897435897436
                      ],
                      "depth": 3.300581932067871,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        261.46153846153845,
                        259.3076923076923
                      ],
                      "depth": 3.3178534507751465,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        265.53846153846155,
                        259.02564102564105
                      ],
                      "depth": 3.320301055908203,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        269.61538461538464,
                        258.7435897435897
                      ],
                      "depth": 3.3197906017303467,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        273.6923076923077,
                        258.46153846153845
                      ],
                      "depth": 4.2923407554626465,
                      "warnings": [
                        "depth_dispersion",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        277.7692307692308,
                        258.1794871794872
                      ],
                      "depth": 4.32106876373291,
                      "warnings": [
                        "depth_dispersion",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        281.8461538461538,
                        257.8974358974359
                      ],
                      "depth": 4.849206924438477,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        285.9230769230769,
                        257.61538461538464
                      ],
                      "depth": 4.0612053871154785,
                      "warnings": [
                        "center_differs_from_median",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        290,
                        257.3333333333333
                      ],
                      "depth": 3.6386868953704834,
                      "warnings": [
                        "depth_dispersion",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        294.0769230769231,
                        257.05128205128204
                      ],
                      "depth": 3.6504409313201904,
                      "warnings": [
                        "depth_dispersion",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        298.15384615384613,
                        256.7692307692308
                      ],
                      "depth": 3.653087854385376,
                      "warnings": [
                        "depth_dispersion",
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        302.2307692307692,
                        256.4871794871795
                      ],
                      "depth": 4.858222484588623,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        306.3076923076923,
                        256.20512820512823
                      ],
                      "depth": 4.85624361038208,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        310.38461538461536,
                        255.92307692307693
                      ],
                      "depth": 4.859386920928955,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        314.46153846153845,
                        255.64102564102564
                      ],
                      "depth": 4.859609127044678,
                      "warnings": [
                        "inverse_depth_nonplanarity",
                        "adjacent_depth_jump",
                        "possible_depth_layers"
                      ]
                    },
                    {
                      "pixel": [
                        318.53846153846155,
                        255.35897435897436
                      ],
                      "depth": 4.859137058258057,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        322.61538461538464,
                        255.07692307692307
                      ],
                      "depth": 4.856805324554443,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        326.6923076923077,
                        254.7948717948718
                      ],
                      "depth": 4.859233856201172,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        330.7692307692308,
                        254.51282051282053
                      ],
                      "depth": 4.85746955871582,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        334.8461538461538,
                        254.23076923076923
                      ],
                      "depth": 4.856489658355713,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        338.9230769230769,
                        253.94871794871796
                      ],
                      "depth": 4.85670804977417,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        343,
                        253.66666666666666
                      ],
                      "depth": 4.858291149139404,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        347.0769230769231,
                        253.3846153846154
                      ],
                      "depth": 4.858821392059326,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        351.15384615384613,
                        253.1025641025641
                      ],
                      "depth": 4.859583377838135,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        355.2307692307692,
                        252.82051282051282
                      ],
                      "depth": 4.859586238861084,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        359.30769230769226,
                        252.53846153846155
                      ],
                      "depth": 4.858699798583984,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        363.38461538461536,
                        252.25641025641025
                      ],
                      "depth": 4.861387252807617,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        367.46153846153845,
                        251.97435897435898
                      ],
                      "depth": 4.859826564788818,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        371.53846153846155,
                        251.69230769230768
                      ],
                      "depth": 4.859100341796875,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        375.61538461538464,
                        251.4102564102564
                      ],
                      "depth": 4.860244274139404,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        379.6923076923077,
                        251.12820512820514
                      ],
                      "depth": 4.85999059677124,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        383.7692307692308,
                        250.84615384615384
                      ],
                      "depth": 4.859595775604248,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        387.8461538461538,
                        250.56410256410257
                      ],
                      "depth": 4.859199523925781,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        391.9230769230769,
                        250.28205128205127
                      ],
                      "depth": 4.85947847366333,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        396,
                        250
                      ],
                      "depth": 4.858602523803711,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                }
              },
              "warnings": [
                {
                  "code": "segment_noncollinearity",
                  "message": "Depth samples are not a straight 3-D support line; may cross an edge or curved surface.",
                  "severity": "warning",
                  "relative_line_residual": 0.46473434550747295,
                  "segment": "direction"
                }
              ],
              "sampling_policy": "center-pixel depth sampling",
              "quality_is_advisory": true,
              "M": [
                230,
                360
              ]
            },
            "arguments": {
              "id": "center_sofa",
              "kind": "move",
              "mode": "ruler",
              "object_id": "sofa",
              "reference_id": "wall_unit",
              "A": [
                237,
                261
              ],
              "B": [
                396,
                250
              ],
              "P": [
                237,
                261
              ],
              "M": [
                230,
                360
              ],
              "length_ratio": "move_ratio",
              "anchor_fraction": 0,
              "description": "Move sofa back and right, bringing the visible backrest midpoint to the wall below the painting midpoint.",
              "edit_prompt": "Move the entire blue sofa back against the wall and center it directly beneath the painting, keeping its feet on the floor. Preserve its size, orientation, cushions, pillows and throw, and leave the painting, lamp, window and room unchanged."
            },
            "control_contract": "five-point control",
            "edit_prompt": "Move the entire blue sofa back against the wall and center it directly beneath the painting, keeping its feet on the floor. Preserve its size, orientation, cushions, pillows and throw, and leave the painting, lamp, window and room unchanged."
          },
          "note": "Anchor the displacement at the sofa back and place the locator on the sofa.",
          "commentary": "not logged",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "wall_below_painting": [
              396,
              250
            ],
            "A": [
              237,
              261
            ],
            "B": [
              396,
              250
            ],
            "P": [
              237,
              261
            ],
            "locator": [
              230,
              360
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ],
            "measurement": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ],
            "axis": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ],
            "move": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "Logged target-ruler preview",
              "src": "static/hd/agent/d3-6-preview.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d3-6-preview-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Shifted scene",
              "src": "static/hd/agent/d3-cue-move.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d3-cue-move-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Logged ruler detail",
              "src": "static/hd/agent/d3-6-detail.webp",
              "width": 620,
              "height": 428,
              "thumb": "static/hd/agent/d3-6-detail-sm.webp",
              "thumbWidth": 480
            }
          ]
        },
        {
          "tool": "submit_plan",
          "seq": 22,
          "ok": true,
          "args": {
            "reviewed_revision": 5,
            "summary": "Reviewed one MOVE ruler: visible sofa backrest midpoint [237,261] to wall [396,250], directly below painting midpoint [396,154]. Measured displacement 1.88636 relative depth units divided by wall reference length 2.28930 gives positive ratio 0.823991, anchor fraction zero. Move entire sofa back and right without resizing or changing other objects. Visible backrest is a contact proxy; hidden rear thickness, exact wall contact and floor support cannot be verified in this source-only overlay."
          },
          "result": {
            "status": "submitted",
            "revision": 5,
            "summary": "Reviewed one MOVE ruler: visible sofa backrest midpoint [237,261] to wall [396,250], directly below painting midpoint [396,154]. Measured displacement 1.88636 relative depth units divided by wall reference length 2.28930 gives positive ratio 0.823991, anchor fraction zero. Move entire sofa back and right without resizing or changing other objects. Visible backrest is a contact proxy; hidden rear thickness, exact wall contact and floor support cannot be verified in this source-only overlay.",
            "control_contract": "five-point control",
            "quality_warnings_do_not_block_submission": true
          },
          "note": "Submit the previewed displacement with the instruction to keep the sofa's feet on the floor.",
          "commentary": "The ruler moves the backrest midpoint right and back to the visible wall directly below the painting’s center. Its measured displacement is 0.824 times the selected wall reference. Exact rear contact and floor support remain approximate because the sofa’s rear surface is hidden; this overlay is not an edited-image preview.",
          "points": {
            "sofa_back_middle": [
              237,
              261
            ],
            "painting_middle": [
              396,
              154
            ],
            "wall_lower": [
              480,
              325
            ],
            "wall_upper": [
              480,
              220
            ],
            "wall_left": [
              300,
              230
            ],
            "wall_right": [
              550,
              230
            ],
            "R0": [
              300,
              230
            ],
            "R1": [
              550,
              230
            ],
            "wall_below_painting": [
              396,
              250
            ],
            "A": [
              237,
              261
            ],
            "B": [
              396,
              250
            ],
            "P": [
              237,
              261
            ],
            "locator": [
              230,
              360
            ]
          },
          "lines": {
            "reference": [
              [
                300,
                230
              ],
              [
                550,
                230
              ]
            ],
            "measurement": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ],
            "axis": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ],
            "move": [
              [
                237,
                261
              ],
              [
                396,
                250
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "RulerEdit output",
              "src": "static/hd/agent/d3-result.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d3-result-sm.webp",
              "thumbWidth": 480
            }
          ]
        }
      ],
      "submission": {
        "kind": "move",
        "points (x, y)": {
          "A": [
            237,
            261
          ],
          "B": [
            396,
            250
          ],
          "P": [
            237,
            261
          ],
          "R0": [
            300,
            230
          ],
          "R1": [
            550,
            230
          ]
        },
        "locator (x, y)": [
          230,
          360
        ],
        "r": 0.8239912249913508,
        "alpha": 0,
        "edit instruction": "Move the entire blue sofa back against the wall and center it directly beneath the painting, keeping its feet on the floor. Preserve its size, orientation, cushions, pillows and throw, and leave the painting, lamp, window and room unchanged."
      }
    },
    {
      "title": "Lower the roller blind",
      "request": "Lower the roller blind until its bottom edge is halfway down the window, measured inside the window frame.",
      "source": {
        "src": "static/hd/agent/d4-source.webp",
        "width": 1536,
        "height": 1024,
        "thumb": "static/hd/agent/d4-source-sm.webp",
        "thumbWidth": 480
      },
      "size": [
        768,
        512
      ],
      "frameBox": null,
      "supplied": null,
      "steps": [
        {
          "tool": "set_reference",
          "seq": 4,
          "ok": true,
          "args": {
            "id": "window_height",
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ]
          },
          "result": {
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ],
            "length": 1.3367207239974233,
            "locked": false,
            "segment_quality": {
              "sample_count": 54,
              "valid_sample_count": 54,
              "relative_line_residual": 0.021711755491832532,
              "quality_is_advisory": true,
              "warnings": [],
              "profile": [
                {
                  "pixel": [
                    504,
                    64
                  ],
                  "depth": 3.4479246139526367,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    68.01886792452831
                  ],
                  "depth": 3.423267126083374,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    72.0377358490566
                  ],
                  "depth": 3.4321377277374268,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    76.05660377358491
                  ],
                  "depth": 3.4717063903808594,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    80.0754716981132
                  ],
                  "depth": 3.4716262817382812,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    84.09433962264151
                  ],
                  "depth": 3.474371910095215,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    88.11320754716981
                  ],
                  "depth": 3.473757028579712,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    92.13207547169812
                  ],
                  "depth": 3.4744532108306885,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    96.15094339622641
                  ],
                  "depth": 3.475715398788452,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    100.16981132075472
                  ],
                  "depth": 3.4790358543395996,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    104.18867924528303
                  ],
                  "depth": 3.4818084239959717,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    108.20754716981132
                  ],
                  "depth": 3.4818778038024902,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    112.22641509433961
                  ],
                  "depth": 3.488241672515869,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    116.24528301886792
                  ],
                  "depth": 3.498263359069824,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    120.26415094339623
                  ],
                  "depth": 3.498077154159546,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    124.28301886792453
                  ],
                  "depth": 3.5004353523254395,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    128.30188679245282
                  ],
                  "depth": 3.502487897872925,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    132.32075471698113
                  ],
                  "depth": 3.503417491912842,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    136.33962264150944
                  ],
                  "depth": 3.50372576713562,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    140.35849056603774
                  ],
                  "depth": 3.5030524730682373,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    144.37735849056605
                  ],
                  "depth": 3.503221273422241,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    148.39622641509436
                  ],
                  "depth": 3.5045039653778076,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    152.41509433962264
                  ],
                  "depth": 3.5046448707580566,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    156.43396226415095
                  ],
                  "depth": 3.5067014694213867,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    160.45283018867923
                  ],
                  "depth": 3.5089335441589355,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    164.47169811320754
                  ],
                  "depth": 3.513370990753174,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    168.49056603773585
                  ],
                  "depth": 3.516308546066284,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    172.50943396226415
                  ],
                  "depth": 3.517411708831787,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    176.52830188679246
                  ],
                  "depth": 3.5176918506622314,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    180.54716981132077
                  ],
                  "depth": 3.518378973007202,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    184.56603773584905
                  ],
                  "depth": 3.5184195041656494,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    188.58490566037736
                  ],
                  "depth": 3.5181686878204346,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    192.60377358490567
                  ],
                  "depth": 3.5183985233306885,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    196.62264150943395
                  ],
                  "depth": 3.5179316997528076,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    200.64150943396226
                  ],
                  "depth": 3.5171494483947754,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    204.66037735849056
                  ],
                  "depth": 3.517713785171509,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    208.67924528301887
                  ],
                  "depth": 3.520984172821045,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    212.69811320754715
                  ],
                  "depth": 3.5233569145202637,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    216.71698113207546
                  ],
                  "depth": 3.5246691703796387,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    220.73584905660377
                  ],
                  "depth": 3.5271718502044678,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    224.75471698113208
                  ],
                  "depth": 3.528622627258301,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    228.77358490566039
                  ],
                  "depth": 3.529214859008789,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    232.7924528301887
                  ],
                  "depth": 3.5318994522094727,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    236.811320754717
                  ],
                  "depth": 3.5342259407043457,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    240.83018867924528
                  ],
                  "depth": 3.5366742610931396,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    244.8490566037736
                  ],
                  "depth": 3.5390894412994385,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    248.8679245283019
                  ],
                  "depth": 3.540254831314087,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    252.8867924528302
                  ],
                  "depth": 3.5399749279022217,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    256.90566037735846
                  ],
                  "depth": 3.5377261638641357,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    260.92452830188677
                  ],
                  "depth": 3.5354771614074707,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    264.9433962264151
                  ],
                  "depth": 3.5367560386657715,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    268.9622641509434
                  ],
                  "depth": 3.5414328575134277,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    272.9811320754717
                  ],
                  "depth": 3.541252851486206,
                  "warnings": []
                },
                {
                  "pixel": [
                    504,
                    277
                  ],
                  "depth": 3.541123390197754,
                  "warnings": []
                }
              ],
              "semantic_surface_check": "agent_and_human_review_required"
            },
            "lifted": {
              "R0": {
                "pixel": [
                  504,
                  64
                ],
                "xyz": [
                  0.7522395181166952,
                  -1.1954677819032957,
                  3.4479246139526367
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 3.4479246139526367,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    504,
                    64
                  ],
                  "requested_pixel": [
                    504,
                    64
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.002028104014896987,
                  "inverse_plane_residual": 0.004691445318207397,
                  "center_to_median_relative": 0.004752089973311093,
                  "quantiles": {
                    "min": 3.4246575832366943,
                    "p10": 3.4279308319091797,
                    "median": 3.431617259979248,
                    "p90": 3.449702596664429,
                    "max": 3.4560797214508057
                  },
                  "mad": 0.006959676742553711,
                  "std": 0.009148550805365557,
                  "patch_origin": [
                    502,
                    62
                  ],
                  "patch_bounds": [
                    502,
                    62,
                    507,
                    67
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      3.4279587268829346,
                      3.429443359375,
                      3.428717613220215,
                      3.4279122352600098,
                      3.4246575832366943
                    ],
                    [
                      3.450359582901001,
                      3.4487171173095703,
                      3.4449210166931152,
                      3.4389235973358154,
                      3.4312515258789062
                    ],
                    [
                      3.4560797214508057,
                      3.451906204223633,
                      3.4479246139526367,
                      3.4408836364746094,
                      3.4316165447235107
                    ],
                    [
                      3.4429128170013428,
                      3.444754123687744,
                      3.4443657398223877,
                      3.4399313926696777,
                      3.431617259979248
                    ],
                    [
                      3.4268362522125244,
                      3.4287831783294678,
                      3.4309754371643066,
                      3.4315264225006104,
                      3.4290547370910645
                    ]
                  ],
                  "horizontal_profile": [
                    3.4560797214508057,
                    3.451906204223633,
                    3.4479246139526367,
                    3.4408836364746094,
                    3.4316165447235107
                  ],
                  "vertical_profile": [
                    3.428717613220215,
                    3.4449210166931152,
                    3.4479246139526367,
                    3.4443657398223877,
                    3.4309754371643066
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        502,
                        62
                      ],
                      "to": [
                        502,
                        63
                      ],
                      "depth_from": 3.4279587268829346,
                      "depth_to": 3.450359582901001,
                      "absolute_jump": 0.022400856018066406,
                      "relative_jump": 0.006534750795682902
                    },
                    {
                      "from": [
                        503,
                        62
                      ],
                      "to": [
                        503,
                        63
                      ],
                      "depth_from": 3.429443359375,
                      "depth_to": 3.4487171173095703,
                      "absolute_jump": 0.019273757934570312,
                      "relative_jump": 0.0056200834697800245
                    },
                    {
                      "from": [
                        504,
                        62
                      ],
                      "to": [
                        504,
                        63
                      ],
                      "depth_from": 3.428717613220215,
                      "depth_to": 3.4449210166931152,
                      "absolute_jump": 0.01620340347290039,
                      "relative_jump": 0.004725791185142928
                    },
                    {
                      "from": [
                        502,
                        65
                      ],
                      "to": [
                        502,
                        66
                      ],
                      "depth_from": 3.4429128170013428,
                      "depth_to": 3.4268362522125244,
                      "absolute_jump": 0.01607656478881836,
                      "relative_jump": 0.004691372334595382
                    },
                    {
                      "from": [
                        503,
                        65
                      ],
                      "to": [
                        503,
                        66
                      ],
                      "depth_from": 3.444754123687744,
                      "depth_to": 3.4287831783294678,
                      "absolute_jump": 0.015970945358276367,
                      "relative_jump": 0.004657904722356211
                    },
                    {
                      "from": [
                        504,
                        65
                      ],
                      "to": [
                        504,
                        66
                      ],
                      "depth_from": 3.4443657398223877,
                      "depth_to": 3.4309754371643066,
                      "absolute_jump": 0.013390302658081055,
                      "relative_jump": 0.003902768441020408
                    },
                    {
                      "from": [
                        502,
                        64
                      ],
                      "to": [
                        502,
                        65
                      ],
                      "depth_from": 3.4560797214508057,
                      "depth_to": 3.4429128170013428,
                      "absolute_jump": 0.01316690444946289,
                      "relative_jump": 0.003824350237520916
                    },
                    {
                      "from": [
                        505,
                        62
                      ],
                      "to": [
                        505,
                        63
                      ],
                      "depth_from": 3.4279122352600098,
                      "depth_to": 3.4389235973358154,
                      "absolute_jump": 0.011011362075805664,
                      "relative_jump": 0.0032122648773037924
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 3.4246575832366943,
                      "max": 3.4560797214508057,
                      "median": 3.431617259979248,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              },
              "R1": {
                "pixel": [
                  504,
                  277
                ],
                "xyz": [
                  0.7725728520440058,
                  0.1378449487049471,
                  3.541123390197754
                ],
                "quality": {
                  "policy": "center-pixel depth sampling",
                  "depth": 3.541123390197754,
                  "depth_source": "center_sample",
                  "sample_pixel": [
                    504,
                    277
                  ],
                  "requested_pixel": [
                    504,
                    277
                  ],
                  "depth_available": true,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "sample_count": 25,
                  "patch_sample_count": 25,
                  "invalid_count": 0,
                  "valid_fraction": 1,
                  "neighborhood_clipped": false,
                  "inlier_count": 25,
                  "relative_mad": 0.0022613968469709137,
                  "inverse_plane_residual": 0.0030196343251952325,
                  "center_to_median_relative": 0.00004450216784803877,
                  "quantiles": {
                    "min": 3.4960434436798096,
                    "p10": 3.4973978996276855,
                    "median": 3.54128098487854,
                    "p90": 3.549037742614746,
                    "max": 3.549909830093384
                  },
                  "mad": 0.008008241653442383,
                  "std": 0.01985996034030457,
                  "patch_origin": [
                    502,
                    275
                  ],
                  "patch_bounds": [
                    502,
                    275,
                    507,
                    280
                  ],
                  "radius": 2,
                  "patch_depth": [
                    [
                      3.549909830093384,
                      3.5494210720062256,
                      3.541400194168091,
                      3.5190796852111816,
                      3.4976840019226074
                    ],
                    [
                      3.5492892265319824,
                      3.5486605167388916,
                      3.54128098487854,
                      3.519238233566284,
                      3.4972071647644043
                    ],
                    [
                      3.5485575199127197,
                      3.5478224754333496,
                      3.541123390197754,
                      3.5195841789245605,
                      3.4960434436798096
                    ],
                    [
                      3.5478320121765137,
                      3.546684980392456,
                      3.541341781616211,
                      3.521090507507324,
                      3.496323823928833
                    ],
                    [
                      3.547464370727539,
                      3.546121597290039,
                      3.541106939315796,
                      3.521960973739624,
                      3.4977669715881348
                    ]
                  ],
                  "horizontal_profile": [
                    3.5485575199127197,
                    3.5478224754333496,
                    3.541123390197754,
                    3.5195841789245605,
                    3.4960434436798096
                  ],
                  "vertical_profile": [
                    3.541400194168091,
                    3.54128098487854,
                    3.541123390197754,
                    3.541341781616211,
                    3.541106939315796
                  ],
                  "largest_neighbor_jumps": [
                    {
                      "from": [
                        505,
                        278
                      ],
                      "to": [
                        506,
                        278
                      ],
                      "depth_from": 3.521090507507324,
                      "depth_to": 3.496323823928833,
                      "absolute_jump": 0.02476668357849121,
                      "relative_jump": 0.00708363550566686
                    },
                    {
                      "from": [
                        505,
                        279
                      ],
                      "to": [
                        506,
                        279
                      ],
                      "depth_from": 3.521960973739624,
                      "depth_to": 3.4977669715881348,
                      "absolute_jump": 0.024194002151489258,
                      "relative_jump": 0.006916985135949224
                    },
                    {
                      "from": [
                        505,
                        277
                      ],
                      "to": [
                        506,
                        277
                      ],
                      "depth_from": 3.5195841789245605,
                      "depth_to": 3.4960434436798096,
                      "absolute_jump": 0.023540735244750977,
                      "relative_jump": 0.006733536245754671
                    },
                    {
                      "from": [
                        504,
                        275
                      ],
                      "to": [
                        505,
                        275
                      ],
                      "depth_from": 3.541400194168091,
                      "depth_to": 3.5190796852111816,
                      "absolute_jump": 0.02232050895690918,
                      "relative_jump": 0.006342712002433589
                    },
                    {
                      "from": [
                        505,
                        276
                      ],
                      "to": [
                        506,
                        276
                      ],
                      "depth_from": 3.519238233566284,
                      "depth_to": 3.4972071647644043,
                      "absolute_jump": 0.022031068801879883,
                      "relative_jump": 0.006299617884765498
                    },
                    {
                      "from": [
                        504,
                        276
                      ],
                      "to": [
                        505,
                        276
                      ],
                      "depth_from": 3.54128098487854,
                      "depth_to": 3.519238233566284,
                      "absolute_jump": 0.02204275131225586,
                      "relative_jump": 0.006263500749114798
                    },
                    {
                      "from": [
                        504,
                        277
                      ],
                      "to": [
                        505,
                        277
                      ],
                      "depth_from": 3.541123390197754,
                      "depth_to": 3.5195841789245605,
                      "absolute_jump": 0.02153921127319336,
                      "relative_jump": 0.006119817051733325
                    },
                    {
                      "from": [
                        505,
                        275
                      ],
                      "to": [
                        506,
                        275
                      ],
                      "depth_from": 3.5190796852111816,
                      "depth_to": 3.4976840019226074,
                      "absolute_jump": 0.02139568328857422,
                      "relative_jump": 0.00611710013735187
                    }
                  ],
                  "depth_groups": [
                    {
                      "count": 25,
                      "min": 3.4960434436798096,
                      "max": 3.549909830093384,
                      "median": 3.54128098487854,
                      "contains_center": true
                    }
                  ],
                  "confidence": null
                }
              }
            },
            "warnings": [],
            "constructible": true
          },
          "note": "Measure the visible right inner frame, using it as the full span rather than guessing the hidden glass edge.",
          "commentary": "not logged",
          "points": {
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ]
          },
          "lines": {
            "reference": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ]
          },
          "region": null,
          "images": []
        },
        {
          "tool": "calculate",
          "seq": 7,
          "ok": true,
          "args": {
            "id": "half_height_ratio",
            "expression": "(window_height / 2) / window_height"
          },
          "result": {
            "id": "half_height_ratio",
            "value": 0.5
          },
          "note": "Use half of the measured inner-frame span as the target coverage.",
          "commentary": "not logged",
          "points": {
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ]
          },
          "lines": {
            "reference": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ]
          },
          "region": null,
          "images": [],
          "variables": {
            "window_height": 1.3367207239974233
          }
        },
        {
          "tool": "preview_edit",
          "seq": 10,
          "ok": true,
          "args": {
            "id": "blind_extension",
            "kind": "resize",
            "mode": "ruler",
            "object_id": "roller_blind",
            "reference_id": "window_height",
            "A": [
              504,
              64
            ],
            "B": [
              504,
              277
            ],
            "P": [
              504,
              64
            ],
            "M": [
              385,
              94
            ],
            "length_ratio": "half_height_ratio",
            "anchor_fraction": 0,
            "description": "Extend the blind from its fixed top to half the measured inner-frame height.",
            "edit_prompt": "Lower the roller blind by extending its fabric until its bottom edge reaches the window midpoint shown by the ruler. Keep the top mounting, blind width, window frame, and all surrounding furnishings unchanged."
          },
          "result": {
            "id": "blind_extension",
            "object_id": "roller_blind",
            "kind": "resize",
            "mode": "ruler",
            "description": "Extend the blind from its fixed top to half the measured inner-frame height.",
            "ruler": {
              "controls": {
                "A": [
                  504,
                  64
                ],
                "B": [
                  504,
                  277
                ],
                "P": [
                  504,
                  64
                ],
                "R0": [
                  504,
                  64
                ],
                "R1": [
                  504,
                  277
                ]
              },
              "anchor_fraction": 0,
              "target_length_ratio_d": 0.5,
              "reference_length": 1.3367207239974233,
              "length": 0.6683603619987116,
              "direction": [
                0.015211355343174752,
                0.9974504821179184,
                0.06972195057050438
              ],
              "endpoints": [
                [
                  0.7522395181166952,
                  -1.1954677819032957,
                  3.4479246139526367
                ],
                [
                  0.7624061850803505,
                  -0.5288114165991743,
                  3.4945240020751953
                ]
              ],
              "midpoint": [
                0.7573228515985229,
                -0.8621395992512351,
                3.471224308013916
              ],
              "target_pixels": [
                [
                  504,
                  64
                ],
                [
                  504,
                  171.920174774048
                ]
              ],
              "lifted": {
                "R0": {
                  "pixel": [
                    504,
                    64
                  ],
                  "xyz": [
                    0.7522395181166952,
                    -1.1954677819032957,
                    3.4479246139526367
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.4479246139526367,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      504,
                      64
                    ],
                    "requested_pixel": [
                      504,
                      64
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.002028104014896987,
                    "inverse_plane_residual": 0.004691445318207397,
                    "center_to_median_relative": 0.004752089973311093,
                    "quantiles": {
                      "min": 3.4246575832366943,
                      "p10": 3.4279308319091797,
                      "median": 3.431617259979248,
                      "p90": 3.449702596664429,
                      "max": 3.4560797214508057
                    },
                    "mad": 0.006959676742553711,
                    "std": 0.009148550805365557,
                    "patch_origin": [
                      502,
                      62
                    ],
                    "patch_bounds": [
                      502,
                      62,
                      507,
                      67
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.4279587268829346,
                        3.429443359375,
                        3.428717613220215,
                        3.4279122352600098,
                        3.4246575832366943
                      ],
                      [
                        3.450359582901001,
                        3.4487171173095703,
                        3.4449210166931152,
                        3.4389235973358154,
                        3.4312515258789062
                      ],
                      [
                        3.4560797214508057,
                        3.451906204223633,
                        3.4479246139526367,
                        3.4408836364746094,
                        3.4316165447235107
                      ],
                      [
                        3.4429128170013428,
                        3.444754123687744,
                        3.4443657398223877,
                        3.4399313926696777,
                        3.431617259979248
                      ],
                      [
                        3.4268362522125244,
                        3.4287831783294678,
                        3.4309754371643066,
                        3.4315264225006104,
                        3.4290547370910645
                      ]
                    ],
                    "horizontal_profile": [
                      3.4560797214508057,
                      3.451906204223633,
                      3.4479246139526367,
                      3.4408836364746094,
                      3.4316165447235107
                    ],
                    "vertical_profile": [
                      3.428717613220215,
                      3.4449210166931152,
                      3.4479246139526367,
                      3.4443657398223877,
                      3.4309754371643066
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          502,
                          62
                        ],
                        "to": [
                          502,
                          63
                        ],
                        "depth_from": 3.4279587268829346,
                        "depth_to": 3.450359582901001,
                        "absolute_jump": 0.022400856018066406,
                        "relative_jump": 0.006534750795682902
                      },
                      {
                        "from": [
                          503,
                          62
                        ],
                        "to": [
                          503,
                          63
                        ],
                        "depth_from": 3.429443359375,
                        "depth_to": 3.4487171173095703,
                        "absolute_jump": 0.019273757934570312,
                        "relative_jump": 0.0056200834697800245
                      },
                      {
                        "from": [
                          504,
                          62
                        ],
                        "to": [
                          504,
                          63
                        ],
                        "depth_from": 3.428717613220215,
                        "depth_to": 3.4449210166931152,
                        "absolute_jump": 0.01620340347290039,
                        "relative_jump": 0.004725791185142928
                      },
                      {
                        "from": [
                          502,
                          65
                        ],
                        "to": [
                          502,
                          66
                        ],
                        "depth_from": 3.4429128170013428,
                        "depth_to": 3.4268362522125244,
                        "absolute_jump": 0.01607656478881836,
                        "relative_jump": 0.004691372334595382
                      },
                      {
                        "from": [
                          503,
                          65
                        ],
                        "to": [
                          503,
                          66
                        ],
                        "depth_from": 3.444754123687744,
                        "depth_to": 3.4287831783294678,
                        "absolute_jump": 0.015970945358276367,
                        "relative_jump": 0.004657904722356211
                      },
                      {
                        "from": [
                          504,
                          65
                        ],
                        "to": [
                          504,
                          66
                        ],
                        "depth_from": 3.4443657398223877,
                        "depth_to": 3.4309754371643066,
                        "absolute_jump": 0.013390302658081055,
                        "relative_jump": 0.003902768441020408
                      },
                      {
                        "from": [
                          502,
                          64
                        ],
                        "to": [
                          502,
                          65
                        ],
                        "depth_from": 3.4560797214508057,
                        "depth_to": 3.4429128170013428,
                        "absolute_jump": 0.01316690444946289,
                        "relative_jump": 0.003824350237520916
                      },
                      {
                        "from": [
                          505,
                          62
                        ],
                        "to": [
                          505,
                          63
                        ],
                        "depth_from": 3.4279122352600098,
                        "depth_to": 3.4389235973358154,
                        "absolute_jump": 0.011011362075805664,
                        "relative_jump": 0.0032122648773037924
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.4246575832366943,
                        "max": 3.4560797214508057,
                        "median": 3.431617259979248,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "R1": {
                  "pixel": [
                    504,
                    277
                  ],
                  "xyz": [
                    0.7725728520440058,
                    0.1378449487049471,
                    3.541123390197754
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.541123390197754,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      504,
                      277
                    ],
                    "requested_pixel": [
                      504,
                      277
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.0022613968469709137,
                    "inverse_plane_residual": 0.0030196343251952325,
                    "center_to_median_relative": 0.00004450216784803877,
                    "quantiles": {
                      "min": 3.4960434436798096,
                      "p10": 3.4973978996276855,
                      "median": 3.54128098487854,
                      "p90": 3.549037742614746,
                      "max": 3.549909830093384
                    },
                    "mad": 0.008008241653442383,
                    "std": 0.01985996034030457,
                    "patch_origin": [
                      502,
                      275
                    ],
                    "patch_bounds": [
                      502,
                      275,
                      507,
                      280
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.549909830093384,
                        3.5494210720062256,
                        3.541400194168091,
                        3.5190796852111816,
                        3.4976840019226074
                      ],
                      [
                        3.5492892265319824,
                        3.5486605167388916,
                        3.54128098487854,
                        3.519238233566284,
                        3.4972071647644043
                      ],
                      [
                        3.5485575199127197,
                        3.5478224754333496,
                        3.541123390197754,
                        3.5195841789245605,
                        3.4960434436798096
                      ],
                      [
                        3.5478320121765137,
                        3.546684980392456,
                        3.541341781616211,
                        3.521090507507324,
                        3.496323823928833
                      ],
                      [
                        3.547464370727539,
                        3.546121597290039,
                        3.541106939315796,
                        3.521960973739624,
                        3.4977669715881348
                      ]
                    ],
                    "horizontal_profile": [
                      3.5485575199127197,
                      3.5478224754333496,
                      3.541123390197754,
                      3.5195841789245605,
                      3.4960434436798096
                    ],
                    "vertical_profile": [
                      3.541400194168091,
                      3.54128098487854,
                      3.541123390197754,
                      3.541341781616211,
                      3.541106939315796
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          505,
                          278
                        ],
                        "to": [
                          506,
                          278
                        ],
                        "depth_from": 3.521090507507324,
                        "depth_to": 3.496323823928833,
                        "absolute_jump": 0.02476668357849121,
                        "relative_jump": 0.00708363550566686
                      },
                      {
                        "from": [
                          505,
                          279
                        ],
                        "to": [
                          506,
                          279
                        ],
                        "depth_from": 3.521960973739624,
                        "depth_to": 3.4977669715881348,
                        "absolute_jump": 0.024194002151489258,
                        "relative_jump": 0.006916985135949224
                      },
                      {
                        "from": [
                          505,
                          277
                        ],
                        "to": [
                          506,
                          277
                        ],
                        "depth_from": 3.5195841789245605,
                        "depth_to": 3.4960434436798096,
                        "absolute_jump": 0.023540735244750977,
                        "relative_jump": 0.006733536245754671
                      },
                      {
                        "from": [
                          504,
                          275
                        ],
                        "to": [
                          505,
                          275
                        ],
                        "depth_from": 3.541400194168091,
                        "depth_to": 3.5190796852111816,
                        "absolute_jump": 0.02232050895690918,
                        "relative_jump": 0.006342712002433589
                      },
                      {
                        "from": [
                          505,
                          276
                        ],
                        "to": [
                          506,
                          276
                        ],
                        "depth_from": 3.519238233566284,
                        "depth_to": 3.4972071647644043,
                        "absolute_jump": 0.022031068801879883,
                        "relative_jump": 0.006299617884765498
                      },
                      {
                        "from": [
                          504,
                          276
                        ],
                        "to": [
                          505,
                          276
                        ],
                        "depth_from": 3.54128098487854,
                        "depth_to": 3.519238233566284,
                        "absolute_jump": 0.02204275131225586,
                        "relative_jump": 0.006263500749114798
                      },
                      {
                        "from": [
                          504,
                          277
                        ],
                        "to": [
                          505,
                          277
                        ],
                        "depth_from": 3.541123390197754,
                        "depth_to": 3.5195841789245605,
                        "absolute_jump": 0.02153921127319336,
                        "relative_jump": 0.006119817051733325
                      },
                      {
                        "from": [
                          505,
                          275
                        ],
                        "to": [
                          506,
                          275
                        ],
                        "depth_from": 3.5190796852111816,
                        "depth_to": 3.4976840019226074,
                        "absolute_jump": 0.02139568328857422,
                        "relative_jump": 0.00611710013735187
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.4960434436798096,
                        "max": 3.549909830093384,
                        "median": 3.54128098487854,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "A": {
                  "pixel": [
                    504,
                    64
                  ],
                  "xyz": [
                    0.7522395181166952,
                    -1.1954677819032957,
                    3.4479246139526367
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.4479246139526367,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      504,
                      64
                    ],
                    "requested_pixel": [
                      504,
                      64
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.002028104014896987,
                    "inverse_plane_residual": 0.004691445318207397,
                    "center_to_median_relative": 0.004752089973311093,
                    "quantiles": {
                      "min": 3.4246575832366943,
                      "p10": 3.4279308319091797,
                      "median": 3.431617259979248,
                      "p90": 3.449702596664429,
                      "max": 3.4560797214508057
                    },
                    "mad": 0.006959676742553711,
                    "std": 0.009148550805365557,
                    "patch_origin": [
                      502,
                      62
                    ],
                    "patch_bounds": [
                      502,
                      62,
                      507,
                      67
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.4279587268829346,
                        3.429443359375,
                        3.428717613220215,
                        3.4279122352600098,
                        3.4246575832366943
                      ],
                      [
                        3.450359582901001,
                        3.4487171173095703,
                        3.4449210166931152,
                        3.4389235973358154,
                        3.4312515258789062
                      ],
                      [
                        3.4560797214508057,
                        3.451906204223633,
                        3.4479246139526367,
                        3.4408836364746094,
                        3.4316165447235107
                      ],
                      [
                        3.4429128170013428,
                        3.444754123687744,
                        3.4443657398223877,
                        3.4399313926696777,
                        3.431617259979248
                      ],
                      [
                        3.4268362522125244,
                        3.4287831783294678,
                        3.4309754371643066,
                        3.4315264225006104,
                        3.4290547370910645
                      ]
                    ],
                    "horizontal_profile": [
                      3.4560797214508057,
                      3.451906204223633,
                      3.4479246139526367,
                      3.4408836364746094,
                      3.4316165447235107
                    ],
                    "vertical_profile": [
                      3.428717613220215,
                      3.4449210166931152,
                      3.4479246139526367,
                      3.4443657398223877,
                      3.4309754371643066
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          502,
                          62
                        ],
                        "to": [
                          502,
                          63
                        ],
                        "depth_from": 3.4279587268829346,
                        "depth_to": 3.450359582901001,
                        "absolute_jump": 0.022400856018066406,
                        "relative_jump": 0.006534750795682902
                      },
                      {
                        "from": [
                          503,
                          62
                        ],
                        "to": [
                          503,
                          63
                        ],
                        "depth_from": 3.429443359375,
                        "depth_to": 3.4487171173095703,
                        "absolute_jump": 0.019273757934570312,
                        "relative_jump": 0.0056200834697800245
                      },
                      {
                        "from": [
                          504,
                          62
                        ],
                        "to": [
                          504,
                          63
                        ],
                        "depth_from": 3.428717613220215,
                        "depth_to": 3.4449210166931152,
                        "absolute_jump": 0.01620340347290039,
                        "relative_jump": 0.004725791185142928
                      },
                      {
                        "from": [
                          502,
                          65
                        ],
                        "to": [
                          502,
                          66
                        ],
                        "depth_from": 3.4429128170013428,
                        "depth_to": 3.4268362522125244,
                        "absolute_jump": 0.01607656478881836,
                        "relative_jump": 0.004691372334595382
                      },
                      {
                        "from": [
                          503,
                          65
                        ],
                        "to": [
                          503,
                          66
                        ],
                        "depth_from": 3.444754123687744,
                        "depth_to": 3.4287831783294678,
                        "absolute_jump": 0.015970945358276367,
                        "relative_jump": 0.004657904722356211
                      },
                      {
                        "from": [
                          504,
                          65
                        ],
                        "to": [
                          504,
                          66
                        ],
                        "depth_from": 3.4443657398223877,
                        "depth_to": 3.4309754371643066,
                        "absolute_jump": 0.013390302658081055,
                        "relative_jump": 0.003902768441020408
                      },
                      {
                        "from": [
                          502,
                          64
                        ],
                        "to": [
                          502,
                          65
                        ],
                        "depth_from": 3.4560797214508057,
                        "depth_to": 3.4429128170013428,
                        "absolute_jump": 0.01316690444946289,
                        "relative_jump": 0.003824350237520916
                      },
                      {
                        "from": [
                          505,
                          62
                        ],
                        "to": [
                          505,
                          63
                        ],
                        "depth_from": 3.4279122352600098,
                        "depth_to": 3.4389235973358154,
                        "absolute_jump": 0.011011362075805664,
                        "relative_jump": 0.0032122648773037924
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.4246575832366943,
                        "max": 3.4560797214508057,
                        "median": 3.431617259979248,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "B": {
                  "pixel": [
                    504,
                    277
                  ],
                  "xyz": [
                    0.7725728520440058,
                    0.1378449487049471,
                    3.541123390197754
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.541123390197754,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      504,
                      277
                    ],
                    "requested_pixel": [
                      504,
                      277
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.0022613968469709137,
                    "inverse_plane_residual": 0.0030196343251952325,
                    "center_to_median_relative": 0.00004450216784803877,
                    "quantiles": {
                      "min": 3.4960434436798096,
                      "p10": 3.4973978996276855,
                      "median": 3.54128098487854,
                      "p90": 3.549037742614746,
                      "max": 3.549909830093384
                    },
                    "mad": 0.008008241653442383,
                    "std": 0.01985996034030457,
                    "patch_origin": [
                      502,
                      275
                    ],
                    "patch_bounds": [
                      502,
                      275,
                      507,
                      280
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.549909830093384,
                        3.5494210720062256,
                        3.541400194168091,
                        3.5190796852111816,
                        3.4976840019226074
                      ],
                      [
                        3.5492892265319824,
                        3.5486605167388916,
                        3.54128098487854,
                        3.519238233566284,
                        3.4972071647644043
                      ],
                      [
                        3.5485575199127197,
                        3.5478224754333496,
                        3.541123390197754,
                        3.5195841789245605,
                        3.4960434436798096
                      ],
                      [
                        3.5478320121765137,
                        3.546684980392456,
                        3.541341781616211,
                        3.521090507507324,
                        3.496323823928833
                      ],
                      [
                        3.547464370727539,
                        3.546121597290039,
                        3.541106939315796,
                        3.521960973739624,
                        3.4977669715881348
                      ]
                    ],
                    "horizontal_profile": [
                      3.5485575199127197,
                      3.5478224754333496,
                      3.541123390197754,
                      3.5195841789245605,
                      3.4960434436798096
                    ],
                    "vertical_profile": [
                      3.541400194168091,
                      3.54128098487854,
                      3.541123390197754,
                      3.541341781616211,
                      3.541106939315796
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          505,
                          278
                        ],
                        "to": [
                          506,
                          278
                        ],
                        "depth_from": 3.521090507507324,
                        "depth_to": 3.496323823928833,
                        "absolute_jump": 0.02476668357849121,
                        "relative_jump": 0.00708363550566686
                      },
                      {
                        "from": [
                          505,
                          279
                        ],
                        "to": [
                          506,
                          279
                        ],
                        "depth_from": 3.521960973739624,
                        "depth_to": 3.4977669715881348,
                        "absolute_jump": 0.024194002151489258,
                        "relative_jump": 0.006916985135949224
                      },
                      {
                        "from": [
                          505,
                          277
                        ],
                        "to": [
                          506,
                          277
                        ],
                        "depth_from": 3.5195841789245605,
                        "depth_to": 3.4960434436798096,
                        "absolute_jump": 0.023540735244750977,
                        "relative_jump": 0.006733536245754671
                      },
                      {
                        "from": [
                          504,
                          275
                        ],
                        "to": [
                          505,
                          275
                        ],
                        "depth_from": 3.541400194168091,
                        "depth_to": 3.5190796852111816,
                        "absolute_jump": 0.02232050895690918,
                        "relative_jump": 0.006342712002433589
                      },
                      {
                        "from": [
                          505,
                          276
                        ],
                        "to": [
                          506,
                          276
                        ],
                        "depth_from": 3.519238233566284,
                        "depth_to": 3.4972071647644043,
                        "absolute_jump": 0.022031068801879883,
                        "relative_jump": 0.006299617884765498
                      },
                      {
                        "from": [
                          504,
                          276
                        ],
                        "to": [
                          505,
                          276
                        ],
                        "depth_from": 3.54128098487854,
                        "depth_to": 3.519238233566284,
                        "absolute_jump": 0.02204275131225586,
                        "relative_jump": 0.006263500749114798
                      },
                      {
                        "from": [
                          504,
                          277
                        ],
                        "to": [
                          505,
                          277
                        ],
                        "depth_from": 3.541123390197754,
                        "depth_to": 3.5195841789245605,
                        "absolute_jump": 0.02153921127319336,
                        "relative_jump": 0.006119817051733325
                      },
                      {
                        "from": [
                          505,
                          275
                        ],
                        "to": [
                          506,
                          275
                        ],
                        "depth_from": 3.5190796852111816,
                        "depth_to": 3.4976840019226074,
                        "absolute_jump": 0.02139568328857422,
                        "relative_jump": 0.00611710013735187
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.4960434436798096,
                        "max": 3.549909830093384,
                        "median": 3.54128098487854,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                },
                "P": {
                  "pixel": [
                    504,
                    64
                  ],
                  "xyz": [
                    0.7522395181166952,
                    -1.1954677819032957,
                    3.4479246139526367
                  ],
                  "quality": {
                    "policy": "center-pixel depth sampling",
                    "depth": 3.4479246139526367,
                    "depth_source": "center_sample",
                    "sample_pixel": [
                      504,
                      64
                    ],
                    "requested_pixel": [
                      504,
                      64
                    ],
                    "depth_available": true,
                    "quality_is_advisory": true,
                    "warnings": [],
                    "sample_count": 25,
                    "patch_sample_count": 25,
                    "invalid_count": 0,
                    "valid_fraction": 1,
                    "neighborhood_clipped": false,
                    "inlier_count": 25,
                    "relative_mad": 0.002028104014896987,
                    "inverse_plane_residual": 0.004691445318207397,
                    "center_to_median_relative": 0.004752089973311093,
                    "quantiles": {
                      "min": 3.4246575832366943,
                      "p10": 3.4279308319091797,
                      "median": 3.431617259979248,
                      "p90": 3.449702596664429,
                      "max": 3.4560797214508057
                    },
                    "mad": 0.006959676742553711,
                    "std": 0.009148550805365557,
                    "patch_origin": [
                      502,
                      62
                    ],
                    "patch_bounds": [
                      502,
                      62,
                      507,
                      67
                    ],
                    "radius": 2,
                    "patch_depth": [
                      [
                        3.4279587268829346,
                        3.429443359375,
                        3.428717613220215,
                        3.4279122352600098,
                        3.4246575832366943
                      ],
                      [
                        3.450359582901001,
                        3.4487171173095703,
                        3.4449210166931152,
                        3.4389235973358154,
                        3.4312515258789062
                      ],
                      [
                        3.4560797214508057,
                        3.451906204223633,
                        3.4479246139526367,
                        3.4408836364746094,
                        3.4316165447235107
                      ],
                      [
                        3.4429128170013428,
                        3.444754123687744,
                        3.4443657398223877,
                        3.4399313926696777,
                        3.431617259979248
                      ],
                      [
                        3.4268362522125244,
                        3.4287831783294678,
                        3.4309754371643066,
                        3.4315264225006104,
                        3.4290547370910645
                      ]
                    ],
                    "horizontal_profile": [
                      3.4560797214508057,
                      3.451906204223633,
                      3.4479246139526367,
                      3.4408836364746094,
                      3.4316165447235107
                    ],
                    "vertical_profile": [
                      3.428717613220215,
                      3.4449210166931152,
                      3.4479246139526367,
                      3.4443657398223877,
                      3.4309754371643066
                    ],
                    "largest_neighbor_jumps": [
                      {
                        "from": [
                          502,
                          62
                        ],
                        "to": [
                          502,
                          63
                        ],
                        "depth_from": 3.4279587268829346,
                        "depth_to": 3.450359582901001,
                        "absolute_jump": 0.022400856018066406,
                        "relative_jump": 0.006534750795682902
                      },
                      {
                        "from": [
                          503,
                          62
                        ],
                        "to": [
                          503,
                          63
                        ],
                        "depth_from": 3.429443359375,
                        "depth_to": 3.4487171173095703,
                        "absolute_jump": 0.019273757934570312,
                        "relative_jump": 0.0056200834697800245
                      },
                      {
                        "from": [
                          504,
                          62
                        ],
                        "to": [
                          504,
                          63
                        ],
                        "depth_from": 3.428717613220215,
                        "depth_to": 3.4449210166931152,
                        "absolute_jump": 0.01620340347290039,
                        "relative_jump": 0.004725791185142928
                      },
                      {
                        "from": [
                          502,
                          65
                        ],
                        "to": [
                          502,
                          66
                        ],
                        "depth_from": 3.4429128170013428,
                        "depth_to": 3.4268362522125244,
                        "absolute_jump": 0.01607656478881836,
                        "relative_jump": 0.004691372334595382
                      },
                      {
                        "from": [
                          503,
                          65
                        ],
                        "to": [
                          503,
                          66
                        ],
                        "depth_from": 3.444754123687744,
                        "depth_to": 3.4287831783294678,
                        "absolute_jump": 0.015970945358276367,
                        "relative_jump": 0.004657904722356211
                      },
                      {
                        "from": [
                          504,
                          65
                        ],
                        "to": [
                          504,
                          66
                        ],
                        "depth_from": 3.4443657398223877,
                        "depth_to": 3.4309754371643066,
                        "absolute_jump": 0.013390302658081055,
                        "relative_jump": 0.003902768441020408
                      },
                      {
                        "from": [
                          502,
                          64
                        ],
                        "to": [
                          502,
                          65
                        ],
                        "depth_from": 3.4560797214508057,
                        "depth_to": 3.4429128170013428,
                        "absolute_jump": 0.01316690444946289,
                        "relative_jump": 0.003824350237520916
                      },
                      {
                        "from": [
                          505,
                          62
                        ],
                        "to": [
                          505,
                          63
                        ],
                        "depth_from": 3.4279122352600098,
                        "depth_to": 3.4389235973358154,
                        "absolute_jump": 0.011011362075805664,
                        "relative_jump": 0.0032122648773037924
                      }
                    ],
                    "depth_groups": [
                      {
                        "count": 25,
                        "min": 3.4246575832366943,
                        "max": 3.4560797214508057,
                        "median": 3.431617259979248,
                        "contains_center": true
                      }
                    ],
                    "confidence": null
                  }
                }
              },
              "segment_quality": {
                "reference": {
                  "sample_count": 54,
                  "valid_sample_count": 54,
                  "relative_line_residual": 0.021711755491832532,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "profile": [
                    {
                      "pixel": [
                        504,
                        64
                      ],
                      "depth": 3.4479246139526367,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        68.01886792452831
                      ],
                      "depth": 3.423267126083374,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        72.0377358490566
                      ],
                      "depth": 3.4321377277374268,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        76.05660377358491
                      ],
                      "depth": 3.4717063903808594,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        80.0754716981132
                      ],
                      "depth": 3.4716262817382812,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        84.09433962264151
                      ],
                      "depth": 3.474371910095215,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        88.11320754716981
                      ],
                      "depth": 3.473757028579712,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        92.13207547169812
                      ],
                      "depth": 3.4744532108306885,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        96.15094339622641
                      ],
                      "depth": 3.475715398788452,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        100.16981132075472
                      ],
                      "depth": 3.4790358543395996,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        104.18867924528303
                      ],
                      "depth": 3.4818084239959717,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        108.20754716981132
                      ],
                      "depth": 3.4818778038024902,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        112.22641509433961
                      ],
                      "depth": 3.488241672515869,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        116.24528301886792
                      ],
                      "depth": 3.498263359069824,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        120.26415094339623
                      ],
                      "depth": 3.498077154159546,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        124.28301886792453
                      ],
                      "depth": 3.5004353523254395,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        128.30188679245282
                      ],
                      "depth": 3.502487897872925,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        132.32075471698113
                      ],
                      "depth": 3.503417491912842,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        136.33962264150944
                      ],
                      "depth": 3.50372576713562,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        140.35849056603774
                      ],
                      "depth": 3.5030524730682373,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        144.37735849056605
                      ],
                      "depth": 3.503221273422241,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        148.39622641509436
                      ],
                      "depth": 3.5045039653778076,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        152.41509433962264
                      ],
                      "depth": 3.5046448707580566,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        156.43396226415095
                      ],
                      "depth": 3.5067014694213867,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        160.45283018867923
                      ],
                      "depth": 3.5089335441589355,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        164.47169811320754
                      ],
                      "depth": 3.513370990753174,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        168.49056603773585
                      ],
                      "depth": 3.516308546066284,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        172.50943396226415
                      ],
                      "depth": 3.517411708831787,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        176.52830188679246
                      ],
                      "depth": 3.5176918506622314,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        180.54716981132077
                      ],
                      "depth": 3.518378973007202,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        184.56603773584905
                      ],
                      "depth": 3.5184195041656494,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        188.58490566037736
                      ],
                      "depth": 3.5181686878204346,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        192.60377358490567
                      ],
                      "depth": 3.5183985233306885,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        196.62264150943395
                      ],
                      "depth": 3.5179316997528076,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        200.64150943396226
                      ],
                      "depth": 3.5171494483947754,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        204.66037735849056
                      ],
                      "depth": 3.517713785171509,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        208.67924528301887
                      ],
                      "depth": 3.520984172821045,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        212.69811320754715
                      ],
                      "depth": 3.5233569145202637,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        216.71698113207546
                      ],
                      "depth": 3.5246691703796387,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        220.73584905660377
                      ],
                      "depth": 3.5271718502044678,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        224.75471698113208
                      ],
                      "depth": 3.528622627258301,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        228.77358490566039
                      ],
                      "depth": 3.529214859008789,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        232.7924528301887
                      ],
                      "depth": 3.5318994522094727,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        236.811320754717
                      ],
                      "depth": 3.5342259407043457,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        240.83018867924528
                      ],
                      "depth": 3.5366742610931396,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        244.8490566037736
                      ],
                      "depth": 3.5390894412994385,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        248.8679245283019
                      ],
                      "depth": 3.540254831314087,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        252.8867924528302
                      ],
                      "depth": 3.5399749279022217,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        256.90566037735846
                      ],
                      "depth": 3.5377261638641357,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        260.92452830188677
                      ],
                      "depth": 3.5354771614074707,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        264.9433962264151
                      ],
                      "depth": 3.5367560386657715,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        268.9622641509434
                      ],
                      "depth": 3.5414328575134277,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        272.9811320754717
                      ],
                      "depth": 3.541252851486206,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        277
                      ],
                      "depth": 3.541123390197754,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                },
                "direction": {
                  "sample_count": 54,
                  "valid_sample_count": 54,
                  "relative_line_residual": 0.021711755491832532,
                  "quality_is_advisory": true,
                  "warnings": [],
                  "profile": [
                    {
                      "pixel": [
                        504,
                        64
                      ],
                      "depth": 3.4479246139526367,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        68.01886792452831
                      ],
                      "depth": 3.423267126083374,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        72.0377358490566
                      ],
                      "depth": 3.4321377277374268,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        76.05660377358491
                      ],
                      "depth": 3.4717063903808594,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        80.0754716981132
                      ],
                      "depth": 3.4716262817382812,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        84.09433962264151
                      ],
                      "depth": 3.474371910095215,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        88.11320754716981
                      ],
                      "depth": 3.473757028579712,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        92.13207547169812
                      ],
                      "depth": 3.4744532108306885,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        96.15094339622641
                      ],
                      "depth": 3.475715398788452,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        100.16981132075472
                      ],
                      "depth": 3.4790358543395996,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        104.18867924528303
                      ],
                      "depth": 3.4818084239959717,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        108.20754716981132
                      ],
                      "depth": 3.4818778038024902,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        112.22641509433961
                      ],
                      "depth": 3.488241672515869,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        116.24528301886792
                      ],
                      "depth": 3.498263359069824,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        120.26415094339623
                      ],
                      "depth": 3.498077154159546,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        124.28301886792453
                      ],
                      "depth": 3.5004353523254395,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        128.30188679245282
                      ],
                      "depth": 3.502487897872925,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        132.32075471698113
                      ],
                      "depth": 3.503417491912842,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        136.33962264150944
                      ],
                      "depth": 3.50372576713562,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        140.35849056603774
                      ],
                      "depth": 3.5030524730682373,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        144.37735849056605
                      ],
                      "depth": 3.503221273422241,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        148.39622641509436
                      ],
                      "depth": 3.5045039653778076,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        152.41509433962264
                      ],
                      "depth": 3.5046448707580566,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        156.43396226415095
                      ],
                      "depth": 3.5067014694213867,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        160.45283018867923
                      ],
                      "depth": 3.5089335441589355,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        164.47169811320754
                      ],
                      "depth": 3.513370990753174,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        168.49056603773585
                      ],
                      "depth": 3.516308546066284,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        172.50943396226415
                      ],
                      "depth": 3.517411708831787,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        176.52830188679246
                      ],
                      "depth": 3.5176918506622314,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        180.54716981132077
                      ],
                      "depth": 3.518378973007202,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        184.56603773584905
                      ],
                      "depth": 3.5184195041656494,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        188.58490566037736
                      ],
                      "depth": 3.5181686878204346,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        192.60377358490567
                      ],
                      "depth": 3.5183985233306885,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        196.62264150943395
                      ],
                      "depth": 3.5179316997528076,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        200.64150943396226
                      ],
                      "depth": 3.5171494483947754,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        204.66037735849056
                      ],
                      "depth": 3.517713785171509,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        208.67924528301887
                      ],
                      "depth": 3.520984172821045,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        212.69811320754715
                      ],
                      "depth": 3.5233569145202637,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        216.71698113207546
                      ],
                      "depth": 3.5246691703796387,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        220.73584905660377
                      ],
                      "depth": 3.5271718502044678,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        224.75471698113208
                      ],
                      "depth": 3.528622627258301,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        228.77358490566039
                      ],
                      "depth": 3.529214859008789,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        232.7924528301887
                      ],
                      "depth": 3.5318994522094727,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        236.811320754717
                      ],
                      "depth": 3.5342259407043457,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        240.83018867924528
                      ],
                      "depth": 3.5366742610931396,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        244.8490566037736
                      ],
                      "depth": 3.5390894412994385,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        248.8679245283019
                      ],
                      "depth": 3.540254831314087,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        252.8867924528302
                      ],
                      "depth": 3.5399749279022217,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        256.90566037735846
                      ],
                      "depth": 3.5377261638641357,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        260.92452830188677
                      ],
                      "depth": 3.5354771614074707,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        264.9433962264151
                      ],
                      "depth": 3.5367560386657715,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        268.9622641509434
                      ],
                      "depth": 3.5414328575134277,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        272.9811320754717
                      ],
                      "depth": 3.541252851486206,
                      "warnings": []
                    },
                    {
                      "pixel": [
                        504,
                        277
                      ],
                      "depth": 3.541123390197754,
                      "warnings": []
                    }
                  ],
                  "semantic_surface_check": "agent_and_human_review_required"
                }
              },
              "warnings": [],
              "sampling_policy": "center-pixel depth sampling",
              "quality_is_advisory": true,
              "M": [
                385,
                94
              ]
            },
            "arguments": {
              "id": "blind_extension",
              "kind": "resize",
              "mode": "ruler",
              "object_id": "roller_blind",
              "reference_id": "window_height",
              "A": [
                504,
                64
              ],
              "B": [
                504,
                277
              ],
              "P": [
                504,
                64
              ],
              "M": [
                385,
                94
              ],
              "length_ratio": "half_height_ratio",
              "anchor_fraction": 0,
              "description": "Extend the blind from its fixed top to half the measured inner-frame height.",
              "edit_prompt": "Lower the roller blind by extending its fabric until its bottom edge reaches the window midpoint shown by the ruler. Keep the top mounting, blind width, window frame, and all surrounding furnishings unchanged."
            },
            "control_contract": "five-point control",
            "edit_prompt": "Lower the roller blind by extending its fabric until its bottom edge reaches the window midpoint shown by the ruler. Keep the top mounting, blind width, window frame, and all surrounding furnishings unchanged."
          },
          "note": "Place the span at the top of the blind, along the frame direction. This is a final span, not a travel distance.",
          "commentary": "not logged",
          "points": {
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ],
            "A": [
              504,
              64
            ],
            "B": [
              504,
              277
            ],
            "P": [
              504,
              64
            ],
            "locator": [
              385,
              94
            ]
          },
          "lines": {
            "reference": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ],
            "axis": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ],
            "resize": [
              [
                504,
                64
              ],
              [
                504,
                171.920174774048
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "Logged target-ruler preview",
              "src": "static/hd/agent/d4-3-preview.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d4-3-preview-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Swept surface",
              "src": "static/hd/agent/d4-cue-resize.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d4-cue-resize-sm.webp",
              "thumbWidth": 480
            },
            {
              "label": "Logged ruler detail",
              "src": "static/hd/agent/d4-3-detail.webp",
              "width": 482,
              "height": 322,
              "thumb": "static/hd/agent/d4-3-detail-sm.webp",
              "thumbWidth": 480
            }
          ]
        },
        {
          "tool": "submit_plan",
          "seq": 13,
          "ok": true,
          "args": {
            "reviewed_revision": 2,
            "summary": "Reviewed one resize ruler for lowering the roller blind. Inner-frame reference runs from [504,64] to [504,277], measured length 1.33672 in predicted-depth units. Final top-anchored span is half that length, 0.66836, using ratio 0.5 and anchor fraction 0; target bottom projects to y=171.92. Extend fabric while preserving mounting, width, frame and furnishings. Boundary selection and predicted depth introduce approximate placement uncertainty; no edited image was generated."
          },
          "result": {
            "status": "submitted",
            "revision": 2,
            "summary": "Reviewed one resize ruler for lowering the roller blind. Inner-frame reference runs from [504,64] to [504,277], measured length 1.33672 in predicted-depth units. Final top-anchored span is half that length, 0.66836, using ratio 0.5 and anchor fraction 0; target bottom projects to y=171.92. Extend fabric while preserving mounting, width, frame and furnishings. Boundary selection and predicted depth introduce approximate placement uncertainty; no edited image was generated.",
            "control_contract": "five-point control",
            "quality_warnings_do_not_block_submission": true
          },
          "note": "Submit the reviewed half-span and preserve the window and room.",
          "commentary": "Reviewed the ruler: it uses the inside frame from y=64 to y=277, with the blind’s top fixed. The final span is 0.5 times that measured height, placing the bottom edge near y=172. Placement is approximate because it relies on image-selected boundaries and predicted depth; the frame and furnishings remain unchanged.",
          "points": {
            "R0": [
              504,
              64
            ],
            "R1": [
              504,
              277
            ],
            "A": [
              504,
              64
            ],
            "B": [
              504,
              277
            ],
            "P": [
              504,
              64
            ],
            "locator": [
              385,
              94
            ]
          },
          "lines": {
            "reference": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ],
            "axis": [
              [
                504,
                64
              ],
              [
                504,
                277
              ]
            ],
            "resize": [
              [
                504,
                64
              ],
              [
                504,
                171.920174774048
              ]
            ]
          },
          "region": null,
          "images": [
            {
              "label": "RulerEdit output",
              "src": "static/hd/agent/d4-result.webp",
              "width": 768,
              "height": 512,
              "thumb": "static/hd/agent/d4-result-sm.webp",
              "thumbWidth": 480
            }
          ]
        }
      ],
      "submission": {
        "kind": "resize",
        "points (x, y)": {
          "A": [
            504,
            64
          ],
          "B": [
            504,
            277
          ],
          "P": [
            504,
            64
          ],
          "R0": [
            504,
            64
          ],
          "R1": [
            504,
            277
          ]
        },
        "locator (x, y)": [
          385,
          94
        ],
        "r": 0.5,
        "alpha": 0,
        "edit instruction": "Lower the roller blind by extending its fabric until its bottom edge reaches the window midpoint shown by the ruler. Keep the top mounting, blind width, window frame, and all surrounding furnishings unchanged."
      }
    }
  ]
};
