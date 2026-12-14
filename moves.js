'use strict';
const modes={'':'Weight & reps',load:'Load & reps without max',reps:'Reps only',body:'Bodyweight',added:'Added weight',assist:'Assistance',time:'Duration',hold:'Weighted duration',meters:'Distance',distance:'Weighted distance',band:'Band resistance',machine:'Machine load'};
const unladen=m=>['time','meters','band','body','reps'].includes(m);
const timed=m=>['time','hold'].includes(m);
const lengthMode=m=>['distance','meters'].includes(m);
const hasReps=m=>!timed(m)&&!lengthMode(m);
function capabilities(e){
 const m=e.measure;
 e.trackingType=m||(['Machine','Smith machine'].includes(e.tools[0])?'machine':'weight_reps');
 e.db=e.tools.includes('Dumbbell')||e.name==='Hammer Curl';
 e.lift=e.custom?null:({bench_press:0,squat:1,deadlift:2})[e.id]??null;
 const load=!unladen(m)&&m!=='assist';
 e.capabilities={estimated1RM:!m,strengthStandards:e.lift!==null,progressiveOverload:e.pattern!=='neck',weightRecords:load,repRecords:hasReps(m),timeRecords:timed(m),distanceRecords:lengthMode(m),volume:load&&hasReps(m),relative:!m,muscleVolume:!!e.primary.length,recovery:!!e.primary.length};
 e.tokens=LibraryText(e);
 return e
}
function LibraryText(e){return [e.name,...e.aliases].map(x=>x.toLowerCase().replace(/[^a-z0-9]/g,''))}
'use strict';
const moreMovements=`@press pm pc pl
plate_loaded_chest_press|Plate-Loaded Chest Press|M1|Adjust seat and load equal plates. Press independent handles together at chest height|Hammer Strength Chest Press
barbell_floor_press|Barbell Floor Press|B2|Lie between low rack pins with knees bent. Pause upper arms gently on floor before pressing|Floor Press
weighted_push_up|Weighted Push-Up|W2|Secure a weighted vest and brace over hands. Lower chest while keeping hips aligned then push up
single_arm_dumbbell_floor_press|Single-Arm Dumbbell Floor Press|D2u|Lie down holding one bell above chest. Lower elbow to floor and press without rolling
band_resisted_push_up|Band-Resisted Push-Up|R2r|Secure band across upper back under palms. Keep band below neck as you lower and press
@press pl
smith_machine_decline_bench_press|Smith Machine Decline Bench Press|S2|Secure feet at a mild decline and set stops. Lower bar to lower chest then extend arms
weighted_chest_dip|Weighted Chest Dip|W3|Secure a dip belt and step up to parallel bars. Lean slightly forward and press through a comfortable arc
@fly pl
decline_dumbbell_fly|Decline Dumbbell Fly|D2|Secure feet on decline bench. Open arms with soft elbows and sweep together over chest
@fly pm
suspension_chest_fly|Suspension Chest Fly|W3r|Stand leaning into two secured suspension straps. Open arms a short distance and draw together to rise
@row lu ll tt rm rn
pendlay_row|Pendlay Row|B3|Hinge over a grounded bar with torso nearly horizontal. Row to lower ribs and reset on floor each rep
underhand_barbell_row|Underhand Barbell Row|B2|Hinge with palms forward using light resistance. Draw bar toward waist with elbows tucked
chest_supported_t_bar_row|Chest-Supported T-Bar Row|M2|Set chest pad and stand on footplates. Row neutral handles toward torso without lifting chest
seal_row|Seal Row|B2|Lie prone on a purpose-built raised bench. Row free bar toward underside without lifting torso
kroc_row|Kroc Row|D3u|Brace free hand on sturdy rack and stagger feet. Drive elbow toward hip for repeated long controlled pulls
meadows_row|Meadows Row|B3u|Stand across a landmine sleeve and brace on thigh. Pull sleeve toward same-side ribs with overhand grip
single_arm_cable_row|Single-Arm Cable Row|C2u|Sit with one hand on a mid pulley. Retract shoulder and draw handle toward ribs
high_cable_row|High Cable Row|C2|Face two elevated pulleys. Pull toward upper chest with elbows wide||tt dr rm rn
machine_row|Machine Row|M1|Align sternum with pad and grasp handles. Pull elbows back while keeping chest supported
plate_loaded_row|Plate-Loaded Row|M2|Load both levers equally. Row handles back along the arc with torso supported
lat_focused_machine_row|Lat-Focused Machine Row|M1|Take low neutral handles on supported machine. Drive tucked elbows toward pelvis||lu ll ta
gorilla_row|Gorilla Row|K2u|Hinge over two bells between feet. Press on one handle while rowing the other to ribs
suspension_row|Suspension Row|W1r|Lean back under anchored straps. Maintain a straight body and pull chest toward handles
@down lu ll
wide_grip_lat_pulldown|Wide-Grip Lat Pulldown|C2|Take a grip slightly wider than shoulders. Draw bar toward upper chest with elbows moving down
neutral_grip_lat_pulldown|Neutral-Grip Lat Pulldown|C1|Hold parallel handles with thighs secured. Pull to upper chest with palms facing
underhand_lat_pulldown|Underhand Lat Pulldown|C2|Grip bar palms toward you at shoulder width. Draw elbows toward sides without leaning back
weighted_pull_up|Weighted Pull-Up|W3|Attach load to a secure dip belt and use a stable step. Pull upward with palms away then lower smoothly
weighted_chin_up|Weighted Chin-Up|W3|Secure added load and take a palms-in grip. Lift chin past bar without swinging
assisted_chin_up|Assisted Chin-Up|M1|Set assistance and kneel on pad using steps. Curl and pull toward palms-in handles
kneeling_dual_cable_pulldown|Kneeling Dual Cable Pulldown|C2|Kneel centrally between high pulleys. Bring both elbows toward side seams of shirt
@sweep lu ll ta
cable_pullover|Cable Pullover|C2|Lie on a bench facing away from low cable. Sweep rope from beyond crown toward thighs with elbows soft
@hinge gu gi hl st sm
reverse_hyperextension|Reverse Hyperextension|M2|Lie prone with hips at pad edge and ankles supported. Raise legs to torso line without swinging
@shrug tu
machine_shrug|Machine Shrug|M1|Stand between handles and engage the levers. Raise shoulders with elbows extended
cable_shrug|Cable Shrug|C1|Face low pulley with straight bar held against thighs. Elevate shoulders against downward tension
trap_bar_shrug|Trap Bar Shrug|T2|Stand centered in a trap bar and lift to standing. Elevate shoulders with arms hanging
@over da
seated_barbell_overhead_press|Seated Barbell Overhead Press|B2|Sit on upright support inside a rack with stops. Press from upper chest to above shoulders
standing_dumbbell_shoulder_press|Standing Dumbbell Shoulder Press|D2|Stand with bells beside shoulders. Press overhead without leaning or dipping knees
smith_machine_shoulder_press|Smith Machine Shoulder Press|S2|Set upright seat and stops with bar just in front of face. Press along rails in a comfortable arc
two_hand_landmine_press|Two-Hand Landmine Press|B1|Hold anchored sleeve at chest height with both hands. Push forward and upward along its arc|Landmine Press
single_arm_landmine_press|Single-Arm Landmine Press|B2u|Stand staggered with anchored sleeve at one shoulder. Press diagonally forward without twisting
single_arm_kettlebell_press|Single-Arm Kettlebell Press|K2u|Rack one bell with neutral wrist. Press vertically while staying level through trunk
barbell_push_press|Barbell Push Press|B3|Start in front rack with a secure grip. Dip vertically then drive legs to assist an overhead press
@raise ds
behind_the_body_cable_lateral_raise|Behind-the-Body Cable Lateral Raise|C2u|Pass low handle behind hips to opposite hand. Raise arm sideways without turning
leaning_lateral_raise|Leaning Lateral Raise|D2u|Hold a fixed upright and lean slightly away. Lift free arm out to the side
barbell_upright_row|Barbell Upright Row|B2|Grip a light bar wider than shoulders. Guide elbows outward only through a comfortable range||ds tu
cable_upright_row|Cable Upright Row|C2|Take a rope on low pulley. Draw ends apart up torso stopping below shoulder height||ds tu
@rear dr
single_arm_cable_reverse_fly|Single-Arm Cable Reverse Fly|C2u|Take opposite shoulder-height pulley and steady torso. Open arm across body toward the side
suspension_reverse_fly|Suspension Reverse Fly|W2r|Lean back slightly beneath two straps. Open arms into a T to bring torso up
@curl bl bs
alternating_dumbbell_curl|Alternating Dumbbell Curl|D1u|Stand with bells beside thighs. Supinate and curl one side at a time
dumbbell_preacher_curl|Dumbbell Preacher Curl|D1u|Support upper arm on preacher pad. Curl a single bell through comfortable elbow flexion
machine_preacher_curl|Machine Preacher Curl|M1|Align elbows with machine pivot on angled pad. Curl handles without lifting upper arms
drag_curl|Drag Curl|B2|Hold bar against thighs palms forward. Slide elbows back as bar rises close to torso
cable_preacher_curl|Cable Preacher Curl|C2|Face a low cable across a preacher pad. Curl attached bar with upper arms supported
single_arm_cable_curl|Single-Arm Cable Curl|C1u|Stand facing low pulley with one palm up. Bend elbow to bring handle toward shoulder
suspension_curl|Suspension Curl|W2r|Lean backward from anchored straps with upper arms raised. Curl forehead toward handles
kneeling_high_cable_curl|Kneeling High Cable Curl|C2|Kneel facing a single high pulley. Keep elbows pointing up as you draw bar toward brow
@press tl to ti pm
weighted_triceps_dip|Weighted Triceps Dip|W3|Secure a dip belt and take parallel handles. Keep torso upright through a short bend and press
assisted_dip|Assisted Dip|M1|Choose counterweight and step onto supported pad. Lower with elbows close and press up
jm_press|JM Press|B3|Use a light bar in a rack with safeties. Bend elbows to bring bar above upper chest then extend
@extend tl ti to
rope_pushdown|Rope Pushdown|C1|Take rope ends beneath high pulley. Extend elbows and separate ends near thighs|Triceps Rope Pushdown
straight_bar_pushdown|Straight-Bar Pushdown|C1|Grasp straight handle palms down. Press toward thighs with elbows tucked
v_bar_pushdown|V-Bar Pushdown|C1|Hold angled bar in neutral wrist position. Extend elbows to bring bar toward hips
single_arm_cable_pushdown|Single-Arm Cable Pushdown|C1u|Take high pulley with one hand and brace torso. Press handle down with upper arm still
reverse_grip_pushdown|Reverse-Grip Pushdown|C2|Hold light straight handle palms up. Extend elbows without bending wrists
ez_bar_overhead_extension|EZ-Bar Overhead Extension|E2|Sit supported with curved bar overhead. Bend elbows behind crown then extend
dumbbell_skull_crusher|Dumbbell Skull Crusher|D2|Lie on bench with palms facing. Lower bells beside head and straighten elbows
cable_skull_crusher|Cable Skull Crusher|C2|Lie with head near low pulley. Bend elbows toward crown against cable then extend
cross_body_cable_extension|Cross-Body Cable Extension|C2u|Take opposite high handle near chest. Extend elbow diagonally toward same-side hip
@squat vl vm vi
low_bar_back_squat|Low-Bar Back Squat|B2|Set bar securely across rear delts in rack. Sit back and bend knees then stand with braced torso
safety_bar_squat|Safety Bar Squat|B2|Center padded yoke across shoulders and grasp handles. Sit between hips and drive through midfoot
pendulum_squat|Pendulum Squat|M2|Set stops and place shoulders beneath pads. Follow pivot arc down and extend knees to return
landmine_squat|Landmine Squat|B1|Cup anchored sleeve at upper chest. Bend knees and hips then push floor away
double_kettlebell_front_squat|Double Kettlebell Front Squat|K2|Rack two bells against forearms. Keep elbows supported while sitting down and standing
@split vm vl vi gu gi
forward_lunge|Forward Lunge|D1u|Hold bells at sides and step forward. Lower back knee then push through front foot to return
curtsy_lunge|Curtsy Lunge|W2ur|Step one foot slightly behind and across. Bend front knee in line with toes then stand
split_squat|Split Squat|W1ur|Hold a staggered stance without stepping. Bend both knees and press up through front foot
rear_foot_elevated_smith_split_squat|Rear-Foot-Elevated Smith Split Squat|S2u|Support rear foot on low bench and set stops. Bend front leg then drive through whole foot
@legcurl hl hs st sm
single_leg_seated_curl|Single-Leg Seated Curl|M1u|Secure one thigh with knee near pivot. Draw roller back with one heel
swiss_ball_leg_curl|Swiss Ball Leg Curl|W2r|Lie on back with heels on ball. Bridge hips and draw ball toward seat
@hip gu gi
smith_machine_hip_thrust|Smith Machine Hip Thrust|S2|Brace shoulders on bench with padded bar across hips. Lift pelvis toward level and re-engage stops
single_leg_hip_thrust|Single-Leg Hip Thrust|W2ur|Support shoulders on bench with one foot down. Raise hips while keeping pelvis level
machine_glute_kickback|Machine Glute Kickback|M1u|Brace torso and place foot against pedal. Drive leg back with pelvis steady
barbell_glute_bridge|Barbell Glute Bridge|B2|Lie with padded bar over hips and knees bent. Press feet down to raise pelvis
@calf cm cl so
donkey_calf_raise|Donkey Calf Raise|M2|Hinge under supported hip pad with feet on ledge. Raise heels while knees remain nearly straight
@wrist wf
behind_the_back_wrist_curl|Behind-the-Back Wrist Curl|B2|Hold a light bar behind thighs with palms facing back. Curl wrists without lifting elbows
cable_wrist_curl|Cable Wrist Curl|C1|Support forearms palms up facing low pulley. Flex wrists against straight handle
@grip sg ff
weighted_dead_hang|Weighted Dead Hang|P3t|Use a secure weighted belt and a step below the bar. Support load briefly with a firm grip
@crunch au al
weighted_crunch|Weighted Crunch|P2|Lie with knees bent and plate across chest. Curl ribs toward pelvis without pulling head
decline_sit_up|Decline Sit-Up|W2r|Secure feet on a mild decline. Curl up and flex hips to sit without momentum||au al ip
bicycle_crunch|Bicycle Crunch|N1r|Lie supine with knees raised. Rotate ribs toward opposite knee while extending other leg||oe oi au al
@flex ip il ps
captains_chair_leg_raise|Captain’s Chair Leg Raise|W2r|Brace forearms on pads and back against support. Lift straight legs and curl pelvis slightly
@brace au al tv
barbell_rollout|Barbell Rollout|B3r|Kneel behind freely rolling bar with collars secured. Roll forward only as far as trunk stays braced
weighted_plank|Weighted Plank|P2t|Wear a secured weighted vest in a forearm plank. Keep ribs and pelvis aligned and breathe
kneeling_cable_anti_extension_hold|Kneeling Cable Anti-Extension Hold|C2t|Kneel facing away from high rope with hands overhead. Hold ribs down against backward pull
@rot oe oi
russian_twist|Russian Twist|P2|Sit with feet planted holding plate close. Rotate upper trunk gently side to side
landmine_rotation|Landmine Rotation|B2|Hold anchored sleeve at shoulder height. Pivot through feet and hips to guide bar in an arc
@carry tv es sg
bear_hug_carry|Bear-Hug Carry|P2m|Hug a stable load against chest. Walk with short controlled steps
kettlebell_waiter_carry|Kettlebell Waiter Carry|K2um|Support one bell overhead with straight wrist. Walk keeping ribs down and elbow steady||sa su tv
offset_rack_carry|Offset Rack Carry|K2um|Rack one bell at shoulder height. Walk upright resisting sideways lean||ql oe oi tv
trap_bar_carry|Trap Bar Carry|T2m|Stand centered in trap bar and lift with braced trunk. Walk smoothly keeping frame level||sg ff tu
sled_push|Sled Push|M2m|Brace against handles on a clear flat track. Drive sled forward in short steps||gu gi vl vm
backward_sled_drag|Backward Sled Drag|M2m|Face sled and grip both straps. Walk backward on clear track extending each knee||vl vm vi
walking_lunge_for_distance|Walking Lunge for Distance|N1u|Start tall on a clear path. Alternate controlled lunges moving forward||vl vm gu gi
@hinge gu gi hl st sm
hang_high_pull|Hang High Pull|B3|Start with a light bar above knees and arms long. Extend hips and knees rapidly then lead elbows upward||gu gi tu vl vm
clean_pull|Clean Pull|B3|Set a light bar over midfoot with straight arms. Push from floor and finish tall with a shrug||gu gi vl vm tu
snatch_grip_deadlift|Snatch-Grip Deadlift|B3|Use wide grip on bar and brace over midfoot. Extend knees then hips keeping bar close
deficit_deadlift|Deficit Deadlift|B3|Stand on a low solid platform with bar over feet. Maintain a stable trunk as you extend hips and knees
paused_deadlift|Paused Deadlift|B3|Start from floor with lats braced. Pause just below knees without losing tension then stand
block_pull|Block Pull|B2|Rest plates on stable blocks above floor. Brace before extending hips and knees
b_stance_romanian_deadlift|B-Stance Romanian Deadlift|D2u|Stagger feet with most weight on front leg. Hinge over lead hip keeping rear toes down for balance
kettlebell_deadlift|Kettlebell Deadlift|K1|Center bell between ankles. Bend hips and knees to grip then stand tall
dumbbell_suitcase_deadlift|Dumbbell Suitcase Deadlift|D2u|Place one bell beside foot on raised blocks. Push floor away and keep trunk level||gu gi es ql
@over da
half_kneeling_dumbbell_press|Half-Kneeling Dumbbell Press|D2u|Kneel on one knee with bell beside shoulder. Press upward without leaning
single_arm_cable_overhead_press|Single-Arm Cable Overhead Press|C2u|Stand facing away from low anchor. Press handle overhead with upright ribs
@scap td
scapular_wall_lift_off|Scapular Wall Lift-Off|N1r|Face wall with arms raised in a Y. Gently lift hands from wall without arching||td sa
@cuff inf tm
cable_external_rotation_at_shoulder_height|Cable External Rotation at Shoulder Height|C2u|Support raised elbow at shoulder level. Rotate forearm upright against a light forward pull
@abd gm ga gp gn
standing_machine_hip_abduction|Standing Machine Hip Abduction|M1u|Brace pelvis against machine with outside thigh on pad. Move leg away from center
@add ad ab am gc
standing_machine_hip_adduction|Standing Machine Hip Adduction|M1u|Support trunk with inside thigh against pad. Pull thigh inward without turning hips
@resist oe oi tv
half_kneeling_pallof_press|Half-Kneeling Pallof Press|C2u|Kneel side-on to pulley with one foot forward. Reach handle out and resist rotation
@brace au al tv
stability_ball_stir_the_pot|Stability Ball Stir the Pot|W3r|Hold a forearm plank on a supported ball. Trace small circles while keeping trunk still
@row lu ll tt rm
single_arm_machine_row|Single-Arm Machine Row|M1u|Brace chest on pad and take one handle. Pull elbow back without rotating
@press pm pc pl
single_arm_machine_chest_press|Single-Arm Machine Chest Press|M1u|Set seat at chest height and hold one handle. Press forward while keeping back against pad
@hip gu gi
banded_glute_bridge|Banded Glute Bridge|R1r|Place loop above knees and lie with feet planted. Drive hips up while maintaining light outward pressure
@knee rf vl vm vi
cable_knee_extension|Cable Knee Extension|C2u|Sit facing away from low pulley with ankle cuff. Straighten knee without lifting thigh
@reach sa
incline_push_up_plus|Incline Push-Up Plus|W1r|Hold a straight-arm plank on a bench. Push torso away by spreading shoulder blades`;

