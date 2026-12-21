'use strict';
const Library=(()=>{
const references={
 "base": [
  "Anatomy and Physiology 2e · Chapter 11, The Muscular System",
  "2022",
  "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-introduction"
 ],
 "ns": [
  "NSCA · Essentials of Strength Training and Conditioning, 4th ed.",
  "2016",
  "https://ncbi.nlm.nih.gov/nlmcatalog/101647597"
 ],
 "neck": [
  "Neck pain · Chelsea and Westminster Hospital NHS Foundation Trust",
  "Patient guidance",
  "https://www.chelwest.nhs.uk/your-visit/patient-leaflets/medicine-services/neck-pain"
 ],
 "bench": [
  "Effects of Horizontal and Incline Bench Press on Neuromuscular Adaptations in Untrained Young Men",
  2020,
  "https://pubmed.ncbi.nlm.nih.gov/32922646/"
 ],
 "curl": [
  "Distinct muscle growth and strength adaptations after preacher and incline biceps curls",
  2025,
  "https://pubmed.ncbi.nlm.nih.gov/39809454/"
 ],
 "tri": [
  "Triceps brachii hypertrophy is substantially greater after elbow extension training performed in the overhead versus neutral arm position",
  2023,
  "https://pubmed.ncbi.nlm.nih.gov/35819335/"
 ],
 "squat": [
  "Effects of squat training with different depths on lower limb muscle volumes",
  2019,
  "https://pubmed.ncbi.nlm.nih.gov/31230110/"
 ],
 "calf": [
  "Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training",
  2023,
  "https://pubmed.ncbi.nlm.nih.gov/38156065/"
 ],
 "ham": [
  "Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths",
  2021,
  "https://pubmed.ncbi.nlm.nih.gov/33009197/"
 ],
 "glute": [
  "Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift",
  2023,
  "https://pubmed.ncbi.nlm.nih.gov/37877099/"
 ],
 "rom": [
  "Effects of range of motion on muscle development during resistance training interventions: A systematic review",
  2020,
  "https://pubmed.ncbi.nlm.nih.gov/32030125/"
 ],
 "acsm": [
  "American College of Sports Medicine Position Stand. Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews",
  2026,
  "https://pubmed.ncbi.nlm.nih.gov/41843416/"
 ],
 "emg": [
  "Interpreting Signal Amplitudes in Surface Electromyography Studies in Sport and Rehabilitation Sciences",
  2017,
  "https://pubmed.ncbi.nlm.nih.gov/29354060/"
 ]
};
const anatomy=`#chest|Chest|Pectorals|chest|Pressing angle changes the line of force. Start a low incline around 15–30° if comfortable. A steeper press often asks more of the front deltoid. A cable pulls toward its pulley, so change pulley height to change the path.|Upper, central and lower fibers work together. An incline trial found a difference at just one measurement site. It did not establish one ideal angle.|bench
pc|Upper chest|Pectoralis major · clavicular portion|Below the inner collarbone|Flex and draw the arm across the torso|Assist internal rotation|Shoulder|upper pecs
pm|Middle chest|Pectoralis major · central sternocostal fibers|Across the sternum to the upper arm|Horizontal adduction|Turn the humerus inward|Shoulder|mid pecs
pl|Lower chest|Pectoralis major · inferior sternocostal and abdominal fibers|Lower sternum and upper abdominal fascia|Draw an elevated arm down and across|Extend the flexed arm|Shoulder|lower pecs
pn|Pec minor|Pectoralis minor|Deep to pec major, ribs to coracoid|Draw shoulder blade forward and down|Assist inspiration with shoulder blade fixed|Scapulothoracic interface
sa|Serratus|Serratus anterior|Saw-shaped slips on the side ribs|Protract and upwardly rotate the shoulder blade|Keep its medial border close to the ribs|Scapulothoracic interface|boxer muscle|obliques
#shoulders|Shoulders|Deltoids & rotator cuff|deltoids|Press in a comfortable plane slightly forward of the sides. Cables pull toward the anchor, while dumbbells pull down. The perpendicular distance to that force changes shoulder torque.|A raise cannot switch off the other deltoid portions. The cuff helps center the humeral head through much of the movement.|base
da|Front delt|Deltoid · anterior|Front of shoulder below clavicle|Shoulder flexion|Horizontal adduction and internal rotation|Shoulder|anterior deltoid
ds|Side delt|Deltoid · lateral|Outer shoulder, below acromion|Lift arm away from body|Steady the shoulder during elevation|Shoulder|middle delt medial delt
dr|Rear delt|Deltoid · posterior|Back of shoulder below scapular spine|Horizontal abduction|Extension and external rotation|Shoulder|posterior deltoid
su|Upper cuff|Supraspinatus|Above the spine of the shoulder blade, deep to trapezius|Assist arm elevation|Compress humeral head into socket|Shoulder|rotator cuff
inf|Posterior cuff|Infraspinatus|Below scapular spine, behind shoulder|External rotation|Stabilize shoulder during presses|Shoulder|rotator cuff|upper-back
tm|Small round muscle|Teres minor|Outer scapular border above teres major|External rotation|Assist adduction and joint control|Shoulder|rotator cuff|upper-back
sub|Front cuff|Subscapularis|Deep on rib-facing surface of scapula|Internal rotation|Anterior joint stabilization|Shoulder|rotator cuff
#biceps|Biceps|Elbow flexors|biceps|Both biceps heads cross the shoulder. Taking the elbow behind you lengthens them at the shoulder. Bringing it forward shortens them there. A palm-up curl includes supination demand, while neutral and palm-down grips change leverage.|Behind-body and preacher curls can produce different regional changes. This does not demonstrate reliable isolation of one head. Keep the upper arm quiet to control shoulder motion.|curl
bl|Long head|Biceps brachii · long head|Outer front upper arm, tendon above shoulder socket|Bend elbow and turn palm up|Assist shoulder flexion and stability|Shoulder, elbow and proximal radioulnar|outer bicep long head
bs|Short head|Biceps brachii · short head|Inner front upper arm, from coracoid process|Bend elbow and turn palm up|Assist shoulder flexion and adduction|Shoulder, elbow and proximal radioulnar|inner bicep short head
ba|Deep elbow flexor|Brachialis|Deep to biceps, humerus to ulna|Flex elbow in all grip positions|Control elbow straightening under load|Elbow
br|Thumb-side flexor|Brachioradialis|Outer forearm from humerus to radius|Bend elbow with a neutral grip|Return forearm toward neutral|Elbow|hammer grip|forearm
#triceps|Triceps|Elbow extensors|triceps|Only the long head crosses the shoulder. Raising the arm overhead lengthens it. One training study found more growth with overhead than neutral-arm cable extensions.|All three heads extend the elbow. Switching handles changes wrist comfort and leverage but cannot isolate the medial or lateral head.|tri
tl|Long head|Triceps brachii · long head|Inner rear arm from below shoulder socket|Extend elbow|Assist shoulder extension and adduction|Shoulder and elbow
to|Lateral head|Triceps brachii · lateral head|Outer rear upper arm|Extend elbow|Control loaded elbow bending|Elbow|outer tricep
ti|Medial head|Triceps brachii · medial head|Deep to other heads near elbow|Extend elbow|Steady elbow through the range|Elbow|inner tricep
#back|Back|Lats, traps & spine|upper-back|Vertical pulls draw the arm down. Rows blend shoulder extension with scapular retraction. A tucked elbow toward the hip favors extension, a wider elbow adds horizontal abduction. Use a grip that allows comfortable travel and let the shoulder blades move.|Width and thickness describe appearance. Grip width and palm orientation can change elbow path but do not reliably isolate upper or lower lat fibers. Depression and retraction are different scapular motions.|base
lu|Upper lats|Latissimus dorsi · superior fibers|Upper lateral back under rear armpit|Adduct and extend the arm|Internal rotation|Shoulder|upper lat
ll|Lower lats|Latissimus dorsi · inferior fibers|Lower back fascia and iliac crest toward upper arm|Extend and adduct the arm|Connect arm force to trunk|Shoulder|lower lat
tu|Upper traps|Trapezius · descending|Neck to outer clavicle|Elevate shoulder blade|Upward rotation and neck support|Shoulder girdle and cervical spine|shrug|trapezius
tt|Middle traps|Trapezius · transverse|Upper thoracic spine to scapular spine|Retract shoulder blade|Steady scapula during rows|Shoulder girdle|mid traps|trapezius
td|Lower traps|Trapezius · ascending|Mid back up to scapular spine|Assist upward rotation|Depression and posterior tilt|Shoulder girdle||trapezius
rm|Large rhomboid|Rhomboid major|Deep between spine and medial scapula|Retract shoulder blade|Downward rotation and fixation|Shoulder girdle
rn|Small rhomboid|Rhomboid minor|Deep just above rhomboid major|Retract shoulder blade|Maintain scapular contact|Shoulder girdle
ta|Large round muscle|Teres major|Lower outer scapula to upper arm|Extend and adduct shoulder|Internal rotation|Shoulder
es|Spinal erectors|Erector spinae|Long columns either side of spine|Extend spine and resist flexion|Bend trunk to one side|Intervertebral joints|iliocostalis longissimus spinalis|lower-back
ql|Deep waist|Quadratus lumborum|Deep between pelvis and lowest rib|Lateral flexion and pelvic hiking|Steady rib and pelvis|Lumbar spine and pelvis|QL|lower-back
mf|Segmental stabilizers|Multifidus|Deep beside vertebral arches|Control segmental spinal motion|Assist extension and opposite rotation|Intervertebral joints||lower-back
#forearms|Forearms & grip|Wrists, fingers & rotation|forearm|Support the forearm during wrist work. A longer lever increases torque. Start near the weighted end when practicing forearm rotation.|Crushing a handle, holding a load, and pinching a plate require different hand positions. One grip test cannot measure them all.|base
wf|Wrist flexors|Flexor carpi radialis and ulnaris|Palm side of forearm|Bend palm toward forearm|Assist wrist deviation|Wrist
we|Wrist extensors|Extensor carpi radialis and ulnaris|Back of forearm|Lift back of hand|Stabilize wrist in grip|Wrist
ff|Finger flexors|Flexor digitorum superficialis and profundus|Front forearm into fingers|Close fingers|Assist wrist flexion|Wrist and finger joints
fe|Finger extensors|Extensor digitorum|Back forearm to fingers|Straighten fingers|Assist wrist extension|Wrist and finger joints
pt|Surface pronator|Pronator teres|Diagonal upper forearm|Rotate palm down|Assist elbow flexion|Elbow and radioulnar joints
pq|Deep pronator|Pronator quadratus|Deep across distal radius and ulna|Rotate palm down|Stabilize distal radioulnar joint|Distal radioulnar
sp|Supinator|Supinator|Deep around upper radius|Rotate palm upward|Assist fine rotational control|Proximal radioulnar
rd|Thumb-side deviators|Radial wrist deviators|Thumb side of wrist|Tilt wrist toward thumb|Steady radial side|Wrist
ud|Little-finger deviators|Ulnar wrist deviators|Little-finger side of wrist|Tilt wrist toward little finger|Steady ulnar side|Wrist
cr|Crushing grip|Digital flexor function|Palm and finger flexor tendons|Compress a handle|Maintain thumb opposition|Hand and fingers
sg|Supporting grip|Sustained digital flexion|Finger flexors and hand|Keep load from slipping|Maintain wrist alignment|Wrist and fingers|support grip
pg|Pinch grip|Thumb opposition and adduction|Thumb pad and opposing fingers|Compress between thumb and fingers|Control object tilt|Thumb and fingers
ws|Wrist stability|Wrist co-contraction|Both sides of wrist|Resist wrist displacement|Transfer force to hand|Wrist
#quads|Quadriceps|Front thigh|quadriceps|Knee extension trains all four muscles. A larger knee bend can increase the demand through more range. Hip flexion shortens rectus femoris at the hip as the knee bends. Work in a controlled range.|The VMO describes distal oblique fibers within vastus medialis. Turning the toes does not isolate an inner or outer quad.|squat
rf|Two-joint quad|Rectus femoris|Center front thigh|Straighten knee|Flex hip|Hip and knee|hip flexor
vl|Outer quad|Vastus lateralis|Outside of thigh|Straighten knee|Contribute to patellar control|Knee|lateral quad
vm|Inner quad|Vastus medialis|Inner thigh above kneecap|Straighten knee|Medial patellar control|Knee|VMO vastus medialis obliquus teardrop
vi|Deep quad|Vastus intermedius|Under rectus femoris against femur|Straighten knee|Control knee bending under load|Knee
#ham|Hamstrings|Back thigh|hamstring|Combine a hip hinge with a knee curl. Hip flexion places the two-joint hamstrings at a longer starting length in a seated curl than a prone curl.|The short head of biceps femoris does not cross the hip. A deadlift alone misses its knee-flexion role.|ham
hl|Outer long head|Biceps femoris · long head|Outer posterior thigh from sit bone|Knee flexion and hip extension|Rotate bent lower leg outward|Hip and knee
hs|Outer short head|Biceps femoris · short head|Deep lateral thigh from femur|Knee flexion|Rotate bent lower leg outward|Knee
st|Inner tendon|Semitendinosus|Superficial inner posterior thigh|Knee flexion and hip extension|Rotate bent lower leg inward|Hip and knee
sm|Deep inner hamstring|Semimembranosus|Deep inner posterior thigh|Knee flexion and hip extension|Rotate bent lower leg inward|Hip and knee
#glutes|Glutes|Buttocks & pelvic control|gluteal|Hip extension drives a rise or thrust. Abduction moves the thigh outward. Rotators control the thigh and pelvis. A deep squat loads a flexed hip, while a bridge can be challenging near lockout. Cable demand depends on line of pull.|Regional actions overlap. A band or foot angle does not guarantee growth in a particular glute region.|glute
gu|Upper glute max|Gluteus maximus · superior fibers|Upper posterior buttock|Hip extension and external rotation|Assist hip abduction|Hip
gi|Lower glute max|Gluteus maximus · inferior fibers|Lower posterior buttock|Hip extension|Assist external rotation and adduction|Hip
ga|Front glute med|Gluteus medius · anterior fibers|Outer upper pelvis near front|Abduct thigh|Assist flexion and internal rotation|Hip
gm|Middle glute med|Gluteus medius · middle fibers|Outer pelvis above greater trochanter|Abduct thigh|Keep pelvis level in single-leg stance|Hip
gp|Rear glute med|Gluteus medius · posterior fibers|Rear outer hip|Abduct thigh|Assist extension and rotational control|Hip
gn|Small glute|Gluteus minimus|Deep to gluteus medius|Abduct and stabilize hip|Assist internal rotation|Hip
gr|Deep rotators|Piriformis, obturators, gemelli and quadratus femoris|Deep behind hip joint|Rotate thigh outward near neutral|Center femoral head|Hip|deep external hip rotators
#calves|Lower legs|Calves, shin & ankle|calves|With a straighter knee the gastrocnemius starts longer. Bending the knee shortens it without shortening soleus at the knee. Control the bottom instead of bouncing.|A seated raise still uses more than one muscle. A standing versus seated trial favored standing for gastrocnemius growth, with similar soleus changes.|calf
cm|Inner calf|Gastrocnemius · medial head|Upper inner calf|Plantar flexion|Assist knee flexion|Knee and ankle
cl|Outer calf|Gastrocnemius · lateral head|Upper outer calf|Plantar flexion|Assist knee flexion|Knee and ankle
so|Deep calf|Soleus|Under gastrocnemius to Achilles|Plantar flexion|Control forward shin travel|Ankle
ts|Front shin|Tibialis anterior|Beside front edge of shin|Lift foot upward|Assist inversion|Ankle and foot|dorsiflexion|tibialis
tp|Deep arch support|Tibialis posterior|Deep rear leg behind inner ankle|Invert foot|Support arch and assist plantar flexion|Ankle and foot
fl|Outer lower leg|Fibularis longus|Outer leg crossing under sole|Evert foot|Stabilize first ray|Ankle and foot|peroneus longus|tibialis
fb|Short outer lower leg|Fibularis brevis|Outer lower leg to fifth metatarsal|Evert foot|Assist plantar flexion|Ankle and foot|peroneus brevis|tibialis
#core|Abdominals & core|Trunk control|abs|Moving ribs toward pelvis or pelvis toward ribs changes the task. Also practice resisting extension, rotation and side bending while breathing.|Upper and lower abs are regions of one rectus abdominis. Raising the legs also requires hip flexors. Pelvic motion distinguishes a reverse crunch from hip flexion.|base
au|Upper abs|Rectus abdominis · superior region|Front abdomen below sternum|Flex trunk|Resist extension|Spine and pelvis|upper rectus
al|Lower abs|Rectus abdominis · inferior region|Front abdomen above pubis|Flex trunk and tilt pelvis posteriorly|Resist extension|Spine and pelvis|lower rectus
oe|Outer obliques|External oblique|Outer lateral abdominal wall|Rotate trunk to opposite side|Side bend and brace|Thoracolumbar spine||obliques
oi|Inner obliques|Internal oblique|Deep to external oblique|Rotate trunk to same side|Side bend and brace|Thoracolumbar spine||obliques
tv|Deep abdominals|Transversus abdominis|Deep circumferential abdominal wall|Compress abdomen|Manage pressure during lifting|Trunk via fascia|TVA transverse
#hips|Hips|Flexors, adductors & abductors|adductors|Hip flexors draw thigh toward trunk. Adductors pull it inward and abductors move it away. Both help control the pelvis during a step.|Adductors contribute to more than squeezing the knees together. Posterior adductor magnus helps extend a flexed hip.|squat
ip|Deep hip flexor|Iliopsoas|Deep front hip formed by iliacus and psoas major|Flex hip|Steady hip in swing|Hip and lumbar region
il|Pelvic hip flexor|Iliacus|Inner surface of ilium|Flex thigh|Steady hip|Hip
ps|Lumbar hip flexor|Psoas major|Deep lumbar spine toward lesser trochanter|Flex hip|Assist lumbar control|Hip and lumbar spine
sr|Tailor muscle|Sartorius|Diagonal across front thigh|Flex, abduct and externally rotate hip|Assist knee flexion|Hip and knee
tf|Front outer hip|Tensor fasciae latae|Outer front pelvis to iliotibial tract|Flex and abduct hip|Assist internal rotation and lateral stability|Hip, knee via IT tract|TFL|quadriceps
am|Large adductor|Adductor magnus|Broad inner rear thigh|Adduct hip|Posterior portion extends hip|Hip
ad|Long adductor|Adductor longus|Superficial inner thigh|Adduct hip|Assist flexion near neutral|Hip
ab|Short adductor|Adductor brevis|Deep to longus|Adduct hip|Assist flexion near neutral|Hip
gc|Slender adductor|Gracilis|Inner thigh to medial shin|Adduct hip|Flex knee|Hip and knee
pe|Upper inner thigh|Pectineus|High inner thigh below groin|Adduct hip|Assist hip flexion|Hip
#neck|Neck|Cervical control|neck|Use only gentle self-resistance with the head neutral. Breathe normally. Stop for pain, dizziness, numbness or radiating symptoms. Seek individual guidance after injury.|Heavy bridging and forced end ranges are unnecessary for learning control. Never press on the throat.|neck
sc|Front neck|Sternocleidomastoid|Behind ear to sternum and clavicle|Rotate head away and side bend toward muscle|Assist neck flexion|Cervical spine|SCM
dc|Deep neck flexors|Longus colli and longus capitis|Deep in front of cervical vertebrae|Gentle neck flexion|Control head position|Cervical spine and skull base
sn|Rear neck|Splenius capitis|Back of neck to skull|Extend head|Turn head to same side|Cervical spine and skull base
ce|Neck extensors|Cervical extensor group|Along back of cervical spine|Extend neck|Resist forward head drift|Cervical spine`;
const patterns=`press|Compound|Push|Shoulder adduction and elbow extension|da tl to ti|su sub inf|Stack wrists over elbows|Bouncing or flaring elbows straight out|Use safeties or a spotter for heavy presses
fly|Isolation|Push|Horizontal shoulder adduction|da|su inf bs|Maintain a soft elbow bend|Turning the fly into a press|Stop before the shoulder rolls forward
reach|Compound|Push|Scapular protraction and upward rotation|da|tv td|Let shoulder blades glide around ribs|Arching the low back|Keep the reach comfortable
over|Compound|Push|Shoulder elevation and elbow extension|ds tl to ti|su inf tv|Keep ribs over hips|Leaning back to finish|Use a pain-free overhead arc
raise|Isolation|Push|Shoulder elevation|su tu|inf sub|Lead with elbows, hands relaxed|Shrugging or using momentum|Avoid forcing a high finish
rear|Isolation|Pull|Horizontal shoulder abduction|tt rm|inf tm|Reach wide rather than shrugging|Throwing the load backward|Shorten the arc if shoulders pinch
cuff|Isolation|Stabilization|Shoulder rotation|dr|su sa|Keep upper arm supported|Twisting the torso|Use light resistance and stay short of end range
curl|Isolation|Pull|Elbow flexion|ba br|ws da|Keep elbows quiet|Rocking or bending the wrist|Avoid sudden extension at the bottom
extend|Isolation|Push|Elbow extension|to ti|ws su|Move at the elbow|Swinging shoulders|Allow a comfortable elbow angle
down|Compound|Pull|Shoulder adduction and elbow flexion|bl bs ba ta|tv inf|Drive elbows down|Swinging or pulling behind neck|Keep shoulders in a comfortable path
sweep|Isolation|Pull|Shoulder extension|ta tl|tv inf|Keep elbows softly fixed|Turning it into a pushdown|Avoid forcing overhead range
row|Compound|Pull|Shoulder extension, scapular retraction and elbow flexion|bl bs ba dr|ws inf tv|Guide elbows back|Shrugging or jerking|Support trunk as needed
shrug|Isolation|Pull|Scapular elevation|tt|sg tv|Lift straight up|Rolling shoulders|Keep neck neutral
scap|Isolation|Pull|Scapular control|tt|su tv|Let blades move on the ribs|Jutting chin forward|Use a small smooth arc
wrist|Isolation|Pull|Wrist or forearm motion|ff|ba|Support the elbow|Moving the whole arm|Start with a very short lever
grip|Isolation|Stabilization|Hand and wrist control|wf|ws|Maintain wrist alignment|Holding your breath|Keep loads clear of feet
carry|Compound|Carry|Loaded gait and trunk stabilization|sg tu|tv gm es|Walk tall with short steps|Leaning or rushing|Clear the path and use a controlled set-down
squat|Compound|Squat|Knee and hip extension|gu gi am|tv es|Track knees with toes|Heels lifting or knees collapsing|Use a depth you can control and set rack stops
split|Compound|Squat|Single-leg knee and hip extension|gu gi am|gm tv|Press through the entire lead foot|Pushing mainly off the trailing leg|Use a hand support for balance
knee|Isolation|Push|Knee extension|vi|tv|Control the lowering phase|Snapping into lockout|Stay within comfortable knee motion
hinge|Compound|Hip hinge|Hip extension with trunk bracing|am|tv sg|Send hips back|Rounding to gain depth|Stop when pelvis no longer moves independently
legcurl|Isolation|Pull|Knee flexion|cm cl|tv gu|Keep hips still|Lifting pelvis or bouncing|Control the return under tension
hip|Isolation|Hip hinge|Hip extension|hl st sm|tv gm|Finish through hips|Arching the lumbar spine|Keep ribs down at the top
abd|Isolation|Stabilization|Hip abduction|tf|tv ql|Keep pelvis level|Rolling trunk sideways|Use support and moderate range
add|Isolation|Pull|Hip adduction|pe|tv gm|Lead with inner thigh|Twisting pelvis|Avoid abrupt wide stretches
flex|Isolation|Pull|Hip flexion|rf sr|tv gm|Lift thigh without leaning|Swinging the foot|Stop short of hip pinching
calf|Isolation|Push|Ankle plantar flexion|tp fl|fb|Rise over ball of foot|Bouncing at the bottom|Hold a stable support
ankle|Isolation|Stabilization|Ankle and foot control|fl|ws|Keep shin still|Turning at the hip|Use a light band and small range
crunch|Isolation|Spinal flexion|Flex spine|oe oi|tv|Bring ribs and pelvis closer|Pulling on neck|Avoid painful loaded flexion
brace|Compound|Anti-extension|Resist spinal extension|oe oi|sa|Exhale while keeping ribs down|Sagging through hips|Reduce lever length before form slips
rot|Compound|Rotation|Trunk rotation|au al|gm tv|Turn through upper trunk and hips|Yanking through low back|Allow feet to pivot under load
resist|Compound|Anti-rotation|Resist trunk rotation|au al|gm|Keep hips and ribs square|Rotating toward resistance|Use a stable anchor
side|Compound|Anti-lateral flexion|Resist trunk side bending|tv|gm|Stack shoulders over hips|Letting hips drop|Start with a short hold
bend|Isolation|Lateral flexion|Side bend trunk|tv|gm|Move in a single plane|Rotating as you bend|Use a small comfortable range
pelvis|Compound|Pelvic stabilization|Control pelvic tilt|oe|oi|Keep belt line level|Shifting to one side|Choose a stable surface
neck|Isolation|Stabilization|Cervical isometric control|ce|tt|Use only gentle pressure|Holding breath or clenching jaw|Stop for pain or dizziness and avoid throat pressure`;
// Permanent ID | display name | equipment, level and recording flags | instructions | aliases | target override
const movements=`@press pm pc pl
bench_press|Bench Press|B2|Lie flat with feet planted. Lower bar to mid chest, then press above shoulders|Flat barbell press
dumbbell_bench_press|Dumbbell Bench Press|D1|Lie flat with bells over chest. Lower beside chest and press up
machine_chest_press|Machine Chest Press|M1|Set handles at chest level. Press forward without lifting the back
smith_machine_bench_press|Smith Machine Bench Press|S2|Center bench under rails and set stops. Lower to chest level and press up
dumbbell_floor_press|Dumbbell Floor Press|D1|Lie on floor with knees bent. Let upper arms touch down gently before pressing
single_arm_cable_chest_press|Single-Arm Cable Chest Press|C2u|Stand staggered facing away from pulley. Press one handle forward without turning
push_up|Push-Up|N1r|Set hands under shoulders and brace in plank. Lower chest and push floor away|Press up
incline_push_up|Incline Push-Up|W1r|Place hands on a fixed elevated surface. Lower chest toward its edge and press away
deficit_push_up|Deficit Push-Up|W3r|Grip stable push-up handles. Lower slightly past hands if comfortable and press up
kettlebell_floor_press|Kettlebell Floor Press|K2u|Lie on back with bell resting against outer forearm. Press one arm vertical from a supported elbow
@press pc
incline_dumbbell_bench_press|Incline Dumbbell Bench Press|D2|Set bench to 15–30° and plant feet. Lower bells beside upper chest and press up with wrists stacked|Incline DB Press,Incline Dumbbell Press
incline_bench_press|Incline Bench Press|B2|Use a low incline with rack safeties. Touch toward upper chest and press back over shoulders|Incline Barbell Press
incline_machine_press|Incline Machine Press|M1|Align grips below shoulders. Press up and forward along the machine path
smith_incline_press|Smith Incline Press|S2|Position a low incline bench under rails with stops. Lower bar toward upper chest and press up
feet_elevated_push_up|Feet-Elevated Push-Up|W2r|Brace feet on a low stable platform. Lower chest between hands and push away
@press pl
decline_bench_press|Decline Bench Press|B2|Secure legs on a mild decline with spotter. Lower bar to lower chest and press
decline_dumbbell_press|Decline Dumbbell Press|D2|Secure legs on decline bench with assistance. Lower weights beside lower chest and drive up
chest_dip|Chest Dip|W3r|Support on parallel bars with slight forward lean. Bend elbows within comfortable depth then push tall|Forward-Leaning Dips
@fly pc
low_to_high_cable_fly|Low-to-High Cable Fly|C2|Set pulleys low behind you. Sweep handles up and in toward upper chest
incline_dumbbell_fly|Incline Dumbbell Fly|D2|Recline at a low incline. Open arms in a shallow arc then bring bells together
@fly pm
horizontal_cable_fly|Horizontal Cable Fly|C1|Set handles at chest height. Hug inward until hands meet in front|Cable Crossover
dumbbell_fly|Dumbbell Fly|D2|Lie flat with bells above chest. Open to a controlled stretch and reverse the arc
pec_deck|Pec Deck|M1|Align upper arms with pads. Bring elbows together against the pads|Machine Chest Fly
single_arm_cable_fly|Single-Arm Cable Fly|C2u|Stand side-on to a chest-level cable. Draw handle across the chest without turning
band_chest_fly|Band Chest Fly|R1r|Fix band behind chest height. Sweep both hands forward until almost touching
@fly pl
high_to_low_cable_fly|High-to-Low Cable Fly|C2|Use high pulleys and a staggered stance. Arc hands down toward front pockets
@reach sa
push_up_plus|Push-Up Plus|W1r|Hold the top of a push-up. Keep elbows extended and spread shoulder blades by pushing away
serratus_punch|Serratus Punch|D1u|Lie supine with one light bell above shoulder. Reach toward ceiling by lifting shoulder blade
wall_slide|Wall Slide|N1r|Place forearms on wall. Slide up while actively reaching into wall
cable_serratus_punch|Cable Serratus Punch|C1u|Face away from chest-height cable with arm extended. Reach handle forward without twisting
scapular_dip|Scapular Dip|W2r|Support yourself on parallel bars. With elbows straight press shoulders down to lift torso||pn sa
@over da
shoulder_press|Shoulder Press|B2|Stand with bar near collarbones. Press upward close to face and finish over midfoot|Overhead Press,OHP,Military Press
dumbbell_shoulder_press|Dumbbell Shoulder Press|D1|Sit supported with bells beside ears. Press overhead in a comfortable arc
arnold_press|Arnold Press|D2|Start seated with palms toward face. Gradually rotate palms forward while pressing
machine_shoulder_press|Machine Shoulder Press|M1|Adjust seat so handles start near ear height. Follow the machine path up
half_kneeling_landmine_press|Half-Kneeling Landmine Press|B2u|Kneel facing an anchored bar. Push the free end up and away with one hand
kettlebell_strict_press|Kettlebell Strict Press|K2u|Stand with bell in front rack. Press without dipping knees
pike_push_up|Pike Push-Up|W2r|Form an inverted V with hips high. Lower head between hands without touching floor and press away
z_press|Z Press|B3|Sit tall inside a rack with legs forward. Press from pins above chest without leaning
@raise da
front_raise|Front Raise|D1|Hold bells ahead of thighs. Lift arms forward to shoulder height|Dumbbell Front Raise
cable_front_raise|Cable Front Raise|C1u|Face away from low pulley. Raise one handle forward with elbow angle fixed
plate_front_raise|Plate Front Raise|P1|Grip plate at opposite edges. Lift forward without rocking back
@raise ds
dumbbell_lateral_raise|Dumbbell Lateral Raise|D1|Stand with bells at sides. Lift out slightly ahead of shoulders
cable_lateral_raise|Cable Lateral Raise|C2u|Stand next to low pulley. Lift the outside arm away in a smooth arc
machine_lateral_raise|Machine Lateral Raise|M1|Align shoulder with pivot. Drive upper arms out against pads
side_lying_lateral_raise|Side-Lying Lateral Raise|D2u|Lie on one side with top arm at hip. Raise the upper arm against gravity
band_lateral_raise|Band Lateral Raise|R1r|Stand on center of band. Raise hands outward while keeping neck relaxed
scaption_raise|Scaption Raise|D1|Point thumbs upward. Lift arms diagonally forward of the sides|Full Can|su ds
@rear dr
reverse_pec_deck|Reverse Pec Deck|M1|Face into chest pad. Sweep grips apart to shoulder line
reverse_fly|Reverse Fly|D2|Hinge forward with a braced trunk. Lift bells out wide with soft elbows|Bent Over Reverse Fly
cable_reverse_fly|Cable Reverse Fly|C2|Cross high cables in front. Open arms horizontally without bending elbows further
band_pull_apart|Band Pull-Apart|R1r|Hold band at chest level. Stretch band across chest with long arms
prone_t_raise|Prone T Raise|D1|Lie face down supported on bench. Lift arms into a T with thumbs up||dr tt
@cuff inf tm
cable_external_rotation|Cable External Rotation|C1u|Place elbow against side with handle across abdomen. Turn forearm outward against cable
side_lying_external_rotation|Side-Lying External Rotation|D1u|Lie on side with upper elbow tucked. Rotate top forearm up while keeping elbow bent
band_external_rotation|Band External Rotation|R1r|Hold band palms up with elbows tucked. Separate hands by rotating both arms outward
@cuff sub
cable_internal_rotation|Cable Internal Rotation|C1u|Stand beside elbow-height cable with near elbow tucked. Rotate hand toward belly
band_internal_rotation|Band Internal Rotation|R1ur|Anchor band beside you. Turn near forearm inward without shoulder rolling forward
@curl bl bs
barbell_curl|Barbell Curl|B1|Stand holding bar palms up. Curl toward shoulders with upper arms by sides
dumbbell_curl|Dumbbell Curl|D1|Start palms inward. Turn palms up while curling both weights|Standing Supinated Dumbbell Curl
incline_dumbbell_curl|Incline Dumbbell Curl|D2|Recline on incline bench, arms hanging behind torso. Curl without moving elbows forward
bayesian_cable_curl|Bayesian Cable Curl|C2u|Stand ahead of low cable with arm behind body. Bend elbow keeping upper arm slightly back
preacher_curl|Preacher Curl|E1|Support upper arms on sloped pad. Curl EZ-bar without lifting elbows
spider_curl|Spider Curl|D2|Lie chest down on incline bench. Curl from hanging arms with elbows ahead of torso
ez_bar_curl|EZ Bar Curl|E1|Grip angled bar on comfortable bends. Curl with wrists aligned|EZ-bar Curl
concentration_curl|Concentration Curl|D1u|Sit with elbow braced inside thigh. Curl one bell toward shoulder
high_cable_curl|High Cable Curl|C2|Stand between high pulleys with arms out. Curl handles toward ears
machine_biceps_curl|Machine Biceps Curl|M1|Align elbows with pivot and settle arms on pad. Curl handles upward
cable_curl|Cable Curl|C1|Stand facing a low pulley. Curl straight handle toward chest
band_curl|Band Curl|R1r|Stand on band with palms up. Bend elbows against rising resistance
@curl ba br
hammer_curl|Hammer Curl|D1|Keep palms facing inward. Curl both weights without rotating wrists
cross_body_hammer_curl|Cross-Body Hammer Curl|D1u|Start with thumb forward. Curl one bell toward opposite chest
reverse_ez_bar_curl|Reverse EZ-Bar Curl|E2|Take a palms-down grip on angled bar. Curl while keeping knuckles high
reverse_curl|Reverse Curl|B2|Grip bar overhand at hip level. Raise to chest with palms still down
rope_hammer_curl|Rope Hammer Curl|C1|Hold bottom cable rope with thumbs up. Pull ends toward shoulders
zottman_curl|Zottman Curl|D2|Curl palms up. Rotate palms down at top and lower slowly||br bl bs
@extend tl ti to
overhead_cable_extension|Overhead Cable Extension|C2|Face away from cable with rope overhead. Bend elbows behind head then straighten
overhead_dumbbell_extension|Overhead Dumbbell Extension|D2|Sit tall supporting one bell with both hands. Lower behind head and extend|Dumbbell Triceps Extension
single_arm_overhead_cable_extension|Single-Arm Overhead Cable Extension|C2u|Face away from low pulley. Extend one elbow overhead without rib flare
skull_crusher|Skull Crusher|E2|Lie on bench with angled bar above shoulders. Bend elbows to take bar behind crown and extend|Lying EZ Bar Extension
tricep_pushdown|Tricep Pushdown|C1|Stand facing high cable with elbows tucked. Press handle down without moving shoulders|Cable Pushdown,Triceps Pushdown,Controlled Pushdown
cable_kickback_for_triceps|Cable Kickback for Triceps|C2u|Hinge toward pulley with upper arm alongside torso. Straighten elbow against cable
dumbbell_triceps_kickback|Dumbbell Triceps Kickback|D1u|Support trunk on bench and hold upper arm parallel to floor. Straighten elbow back
machine_triceps_extension|Machine Triceps Extension|M1|Set elbow on pad at pivot. Extend against handle without lifting upper arm
band_pushdown|Band Pushdown|R1r|Secure band overhead. Push ends toward thighs with elbows at sides
bodyweight_triceps_extension|Bodyweight Triceps Extension|W2r|Hold a fixed chest-high bar. Bend elbows to bring forehead near hands and extend
@press tl ti to pm
close_grip_bench_press|Close Grip Bench Press|B2|Take shoulder-width grip inside rack. Lower bar to sternum and press keeping elbows near torso
diamond_push_up|Diamond Push-Up|W2r|Set hands close below chest. Lower torso as one unit and push away
triceps_dip|Triceps Dip|W3r|Support upright on parallel bars. Bend elbows within comfort then press bars down
@down lu ll
pull_up|Pull-Up|W2r|Hang with comfortable overhand grip. Bring upper chest toward bar without kicking
chin_up|Chin-Up|W2r|Grip bar palms toward you. Drive elbows toward ribs and lower smoothly
neutral_grip_pull_up|Neutral-Grip Pull-Up|W2r|Use parallel handles. Pull body up with palms facing each other
lat_pulldown|Lat Pulldown|M1|Secure thighs beneath pads. Draw bar down toward collarbones|Lat Pull Down
single_arm_kneeling_pulldown|Single-Arm Kneeling Pulldown|C2u|Kneel beneath high cable. Draw elbow to same-side ribs
band_pulldown|Band Pulldown|R1r|Secure band high. Pull handles down to shoulder level
assisted_pull_up|Assisted Pull-Up|M1r|Set counterweight and mount pad carefully. Pull up then descend under control
@sweep lu ll ta
straight_arm_pulldown|Straight-Arm Pulldown|C1|Stand back from high cable. Sweep bar toward thighs with long arms
dumbbell_pullover|Dumbbell Pullover|D2|Lie lengthwise on bench holding one bell securely. Bring it from behind head above chest
machine_pullover|Machine Pullover|M1|Sit aligned to shoulder pivot. Drive elbows down against pads
@row lu ll tt rm rn
bent_over_row|Bent Over Row|B2|Hinge with bar below shoulders. Row toward lower ribs while holding trunk angle|Barbell Row
dumbbell_row|Dumbbell Row|D1u|Support one hand on bench. Pull opposite bell toward hip
seated_cable_row|Seated Cable Row|C1|Sit upright with feet braced. Draw handles toward abdomen
chest_supported_row|Chest-Supported Row|D1|Lie face down on incline bench. Row bells toward ribs and bring shoulder blades together
t_bar_row|T Bar Row|B2|Straddle an anchored bar with secure handle. Pull loaded end toward lower chest
single_arm_cable_row_to_hip|Single-Arm Cable Row to Hip|C2u|Reach toward mid cable with one hand. Guide elbow low toward back pocket||ll lu ta
wide_grip_row|Wide-Grip Row|C2|Sit tall with wide bar. Pull toward upper abdomen with elbows out||tt rm rn dr
rear_delt_row|Rear-Delt Row|D2|Support chest on bench. Row elbows outward toward shoulder level||dr tt
inverted_row|Inverted Row|W2r|Hold a secure waist-high bar from below. Keep trunk straight and pull chest to bar
renegade_row|Renegade Row|D3u|Brace in plank on stable hex bells with feet wide. Pull one bell up without turning
band_row|Band Row|R1r|Secure band in front of torso. Pull both elbows back and squeeze shoulder blades
face_pull|Face Pull|C2|Set rope near eye level. Pull ends toward temples and rotate forearms upward||dr inf tm tt
@shrug tu
dumbbell_shrug|Dumbbell Shrug|D1|Stand tall with weights beside thighs. Raise shoulders toward ears and pause
barbell_shrug|Barbell Shrug|B1|Hold bar in front of thighs. Lift shoulders while keeping elbows straight
@scap td
prone_y_raise|Prone Y Raise|D1|Lie face down over a bench. Lift arms into a Y with thumbs up
cable_y_raise|Cable Y Raise|C2|Stand between low pulleys. Raise handles diagonally overhead in a Y
scapular_pull_up|Scapular Pull-Up|W2r|Hang with straight elbows from a stable bar. Draw shoulders away from ears for a small rise
scapular_retraction|Scapular Retraction|R1r|Hold band anchored in front with straight arms. Draw shoulder blades together||rm rn tt
@wrist wf
wrist_curl|Wrist Curl|D1|Rest forearms on thighs palms up. Curl hands toward forearms
reverse_wrist_curl|Reverse Wrist Curl|D1|Rest forearms palms down with hands free. Lift knuckles toward ceiling||we
wrist_roller|Wrist Roller|P2|Hold a loaded roller with elbows supported. Wind cord with alternating wrist turns then unwind||wf we
resisted_pronation|Resisted Pronation|R1ur|Bend elbow against side holding band. Turn palm down against outward tension||pt pq
resisted_supination|Resisted Supination|R1ur|Support bent elbow holding band. Rotate palm up against inward tension||sp bl bs
radial_deviation|Radial Deviation|D1u|Support forearm thumb up and grip light bell off center. Lift thumb side toward forearm||rd
ulnar_deviation|Ulnar Deviation|R1ur|Anchor band on thumb side. Tilt hand toward little finger against band||ud
@grip ff cr
hand_gripper|Hand Gripper|G1ur|Set spring gripper in palm. Close fingers against handle then slowly release
finger_curl|Finger Curl|D1|Support arms palms up. Let handle roll a little into fingers then close hand
band_finger_extension|Band Finger Extension|R1r|Loop a soft band around fingertips. Spread and straighten fingers slowly||fe
plate_pinch|Plate Pinch|P1ut|Hold a light plate between fingers and thumb beside thigh. Maintain grip for time||pg ff
dead_hang|Dead Hang|W2t|Take a secure bar grip with step below feet. Support body with arms long then step down||sg ff
bottoms_up_kettlebell_hold|Bottoms-Up Kettlebell Hold|K2ut|Use a very light bell inverted near shoulder. Balance with forearm upright||ws cr
@carry sg ff
farmers_carry|Farmer’s Carry|D1m|Lift a matched pair of bells. Walk with arms long and palms facing thighs|Farmers Walk,Farmer's Carry
suitcase_carry|Suitcase Carry|K1um|Stand with one bell beside hip. Walk without tilting to the loaded side||ql oe oi sg
front_rack_carry|Front Rack Carry|K2m|Clean two bells to rack height. Walk with elbows close and ribs stacked||tv es sg
overhead_carry|Overhead Carry|D3um|Press one manageable bell overhead. Keep arm stacked as you walk||su sa tv
@squat vl vm vi rf
squat|Squat|B2|Set bar securely on upper back inside rack. Sit between feet and stand through midfoot|Back Squat
high_bar_back_squat|High-Bar Back Squat|B2|Place bar on upper traps. Bend hips and knees together with tall chest||vm vl vi
front_squat|Front Squat|B2|Rest bar across front shoulders. Keep elbows high while descending and rising
hack_squat|Hack Squat|M1|Set shoulders under pads and release stops. Bend knees while keeping pelvis against pad
sled_leg_press|Sled Leg Press|M1|Place feet flat on sled. Lower until just before pelvis rolls and drive platform away|Leg Press
heel_elevated_squat|Heel-Elevated Squat|D1|Stand on stable heel wedge holding one bell at chest. Allow knees forward as you descend
goblet_squat|Goblet Squat|K1|Hold bell close to sternum. Drop between hips and rise tall
smith_machine_squat|Smith Machine Squat|S2|Set rail stops below planned depth. Descend with bar across upper back and drive up
box_squat|Box Squat|B2|Set stable box behind you inside rack. Sit back to touch without rocking then stand||gu gi vl vm
deep_squat|Deep Squat|W2r|Stand feet comfortably apart. Descend as far as heels and pelvis remain controlled then stand||gu gi am vl vm
belt_squat|Belt Squat|M1|Secure machine belt around hips. Bend knees and hips between platforms then rise
zercher_squat|Zercher Squat|B3|Cradle bar at elbows from rack. Brace tall through the descent and stand
wall_sit|Wall Sit|N1t|Lean against wall with feet forward. Slide to a comfortable knee bend and hold
@split vm vl vi gu gi
bulgarian_split_squat|Bulgarian Split Squat|D2u|Place rear foot on low bench. Lower rear knee then stand using front leg
reverse_lunge|Reverse Lunge|D1u|From standing step back. Lower back knee then push through front foot to return
walking_lunge|Walking Lunge|D2u|Step forward and lower under control. Drive up and step through on other side
step_up|Step-Up|D1u|Place full foot on stable low box. Rise without jumping from lower leg and step down
lateral_lunge|Lateral Lunge|K2u|Hold bell at chest and step sideways. Sit into stepping hip then drive back||am ad vm gu
single_leg_leg_press|Single-Leg Leg Press|M2u|Center one foot on platform. Lower within stable pelvis range and press
pistol_squat|Pistol Squat|W3ur|Use a stable rail for balance. Extend free leg forward and squat on supporting leg
barbell_split_squat|Barbell Split Squat|B2u|Stand staggered under racked bar with safeties. Drop back knee vertically then rise
step_down|Step-Down|W2ur|Stand on low step. Bend supporting knee to tap opposite heel down and rise
@knee rf vl vm vi
leg_extension|Leg Extension|M1|Align knee with pivot and place roller above ankle. Straighten knees and lower
single_leg_extension|Single-Leg Extension|M1u|Fit machine roller against one shin. Extend one knee and lower smoothly
reverse_nordic_curl|Reverse Nordic Curl|W2r|Kneel on padding with hips extended. Lean back from knees a little then return
supported_sissy_squat|Supported Sissy Squat|W3r|Hold stable rail and raise heels. Bend knees forward while leaning trunk back slightly then rise
band_terminal_knee_extension|Band Terminal Knee Extension|R1ur|Place secure band behind slightly bent knee. Straighten against pull without snapping||vm vl vi
@hinge hl st sm gu gi es
romanian_deadlift|Romanian Deadlift|B2|Start standing with soft knees. Slide bar down thighs to a hamstring stretch and return|RDL
stiff_legged_deadlift|Stiff-Legged Deadlift|B2|Start with knees nearly straight. Hinge with bar close until hamstrings limit you then stand
dumbbell_romanian_deadlift|Dumbbell Romanian Deadlift|D1|Hold bells beside thighs. Push hips back until bells reach shins and rise
single_leg_romanian_deadlift|Single-Leg Romanian Deadlift|D2u|Balance on one foot with opposite hand loaded. Reach free heel back then stand tall
good_morning|Good Morning|B2|Place light bar on upper back in rack. Bow from hips then extend to stand
deadlift|Deadlift|B2|Step under bar over midfoot. Brace and push floor away to stand with bar close|Conventional Deadlift
sumo_deadlift|Sumo Deadlift|B2|Take wide stance with hands inside knees. Spread floor and extend hips and knees||gu gi am es vm
trap_bar_deadlift|Trap Bar Deadlift|T2|Center feet between handles. Grip both sides and stand without tilting frame||gu gi es vm vl
cable_pull_through|Cable Pull-Through|C1|Face away from low rope with cable between legs. Hinge back then squeeze hips through
back_extension|Back Extension|W1r|Set pad below hip crease on extension bench. Hinge down then rise to body line
kettlebell_swing|Kettlebell Swing|K3r|Hike bell back high between thighs. Snap hips forward to float bell to chest height
rack_pull|Rack Pull|B2|Set bar below knees on pins. Brace and extend hips to stand||es gu gi
@legcurl hl hs st sm
seated_leg_curl|Seated Leg Curl|M1|Secure thighs and align knees with pivot. Draw heels under seat then extend
lying_leg_curl|Lying Leg Curl|M1|Lie prone with pad above heels. Bend knees without lifting hips
standing_leg_curl|Standing Leg Curl|M1u|Align one lower leg with machine arm. Bend knee toward glute
nordic_hamstring_curl|Nordic Hamstring Curl|W3r|Secure ankles on padded Nordic station. Lower body from knees and catch with hands early
glute_ham_raise|Glute-Ham Raise|W3r|Set knees on curved pad and secure feet. Bend knees to lift torso while maintaining hip extension
sliding_leg_curl|Sliding Leg Curl|W2r|Lie on back with heels on sliders. Lift pelvis and pull heels inward
band_leg_curl|Band Leg Curl|R1ur|Lie prone with band attached low beyond feet. Draw heel toward seat
@hip gu gi
hip_thrust|Hip Thrust|B2|Brace upper back against stable bench with padded bar across hips. Drive hips to level with torso|Barbell Hip Thrust
glute_bridge|Glute Bridge|W1r|Lie on back with knees bent. Drive through feet and lift hips
single_leg_glute_bridge|Single-Leg Glute Bridge|W2ur|Lie with one foot planted and opposite knee up. Lift hips while keeping pelvis level
cable_kickback|Cable Kickback|C1u|Attach ankle cuff facing stack. Reach one heel backward without trunk swing
machine_hip_thrust|Machine Hip Thrust|M1|Secure belt across hips with shoulders supported. Extend hips against machine
frog_pump|Frog Pump|W1r|Lie supine with soles together in comfortable range. Lift hips and pause
@abd ga gm gp gn
cable_hip_abduction|Cable Hip Abduction|C1u|Stand sideways to low cable with outer ankle cuffed. Move leg laterally without leaning
seated_hip_abduction|Seated Hip Abduction|M1|Place knees against outside pads. Spread thighs without rocking
lateral_band_walk|Lateral Band Walk|R1r|Loop mini band above knees and soften knees. Take controlled side steps maintaining tension
side_lying_hip_abduction|Side-Lying Hip Abduction|N1ur|Lie on side with pelvis stacked. Lift upper leg just behind torso
clamshell|Clamshell|R1ur|Lie on side with bent knees and band above thighs. Keep feet together while rotating top knee up||gr gp gu
standing_band_hip_rotation|Standing Band Hip Rotation|R2ur|Support bent working knee with band around ankle. Rotate thigh outward moving foot inward||gr gp
@add am ad ab gc pe
cable_hip_adduction|Cable Hip Adduction|C1u|Cuff nearest ankle at a low pulley. Pull thigh toward midline
seated_hip_adduction|Seated Hip Adduction|M1|Start with pads inside thighs at comfortable width. Squeeze knees together
side_lying_adduction|Side-Lying Adduction|N1ur|Cross top foot in front of lower knee. Raise straight bottom leg toward ceiling
copenhagen_plank|Copenhagen Plank|W3ut|Support upper knee on stable bench and forearm on floor. Lift pelvis and lower leg to hold straight
adductor_squeeze|Adductor Squeeze|W1t|Lie with bent knees and cushion between them. Squeeze gently and hold
@flex ip il ps rf
cable_knee_drive|Cable Knee Drive|C2u|Face away from low pulley with cuff at ankle. Drive knee forward and upward
band_march|Band March|R1ur|Loop mini band around feet and hold rail. Raise one knee while other foot anchors
seated_pike_lift|Seated Pike Lift|N2r|Sit with legs extended and hands beside knees. Raise heels briefly without leaning back
hanging_knee_raise|Hanging Knee Raise|W2r|Hang from bar without swinging. Bend hips and knees to raise thighs
hanging_leg_raise|Hanging Leg Raise|W3r|Hang still with long legs. Lift legs and roll pelvis toward ribs||ip il ps al
standing_diagonal_knee_lift|Standing Diagonal Knee Lift|N1ur|Stand supported. Lift bent knee slightly outward with heel moving inward||sr ip
@calf cm cl so
standing_calf_raise|Standing Calf Raise|M1|Set shoulders under pads and knees nearly straight. Lower heels then rise tall
seated_calf_raise|Seated Calf Raise|M1|Sit with pad over bent knees. Press balls of feet into platform to raise heels||so
leg_press_calf_raise|Leg Press Calf Raise|M2|Use a secured calf-compatible sled with knees soft. Keep forefeet secure and move only ankles
single_leg_calf_raise|Single-Leg Calf Raise|W1ur|Stand supported on one foot. Rise onto toes then lower slowly
dumbbell_calf_raise|Dumbbell Calf Raise|D1|Stand with bells at sides on level ground. Raise heels together and pause
smith_machine_calf_raise|Smith Machine Calf Raise|S2|Set safeties and bar on traps on level floor. Lift both heels and return
@ankle ts
tibialis_raise|Tibialis Raise|N1r|Lean against wall with heels planted ahead. Pull toes toward shins
band_dorsiflexion|Band Dorsiflexion|R1ur|Sit facing a low anchor with band around forefoot. Pull toes upward against band
resisted_ankle_inversion|Resisted Ankle Inversion|R1ur|Sit with band pulling forefoot outward. Turn sole inward slowly||tp ts
resisted_ankle_eversion|Resisted Ankle Eversion|R1ur|Sit with band pulling forefoot inward. Turn sole outward slowly||fl fb
@crunch au al
cable_crunch|Cable Crunch|C1|Kneel with rope beside head. Curl ribs toward pelvis while keeping hips steady
decline_crunch|Decline Crunch|W2r|Secure feet on mild decline. Curl shoulder blades off pad and lower
reverse_crunch|Reverse Crunch|N1r|Lie with bent knees above hips. Curl tailbone up without swinging
machine_crunch|Machine Crunch|M1|Fit chest pad and anchor feet. Round trunk against pad in a small arc
floor_crunch|Floor Crunch|N1r|Lie supine with feet flat. Lift shoulder blades by bringing ribs toward hips
@brace au al tv
ab_wheel_rollout|Ab Wheel Rollout|W3r|Kneel with wheel under shoulders. Roll forward only as far as trunk remains braced and return
plank|Plank|N1t|Place elbows under shoulders. Hold straight line from shoulders to heels
dead_bug|Dead Bug|N1ur|Lie supine with hips bent. Reach opposite arm and leg away without arching back
hollow_body_hold|Hollow Body Hold|N2t|Lie supine with bent knees raised. Lift shoulders and gradually extend legs while bracing
body_saw|Body Saw|W2r|Start in forearm plank on sliders. Glide body backward a short way and return
long_lever_plank|Long-Lever Plank|N2t|Set elbows slightly ahead of shoulders. Brace and hold without arching
@resist oe oi tv
pallof_press|Pallof Press|C1ur|Stand side-on to cable with handle at chest. Press arms forward without turning
band_pallof_hold|Band Pallof Hold|R1ut|Stand side-on to band with arms extended. Resist rotation while breathing
plank_shoulder_tap|Plank Shoulder Tap|N2ur|Start in high plank feet apart. Touch opposite shoulder without rocking hips
bird_dog|Bird Dog|N1ur|Start on all fours. Extend opposite arm and leg without arching||mf es tv
@rot oe oi
cable_woodchopper|Cable Woodchopper|C2u|Start side-on to high cable. Draw handle diagonally toward opposite hip as feet pivot
low_cable_lift|Low Cable Lift|C2u|Start beside a low pulley. Turn and lift handle toward opposite shoulder
band_trunk_rotation|Band Trunk Rotation|R1ur|Face across a chest-height band. Rotate rib cage and pelvis together against pull
@side ql oe oi
side_plank|Side Plank|N1ut|Stack elbow beneath shoulder with legs extended. Lift hips and hold
suitcase_hold|Suitcase Hold|D1ut|Stand holding one bell at side. Remain vertical without leaning away
@bend ql oe oi
dumbbell_side_bend|Dumbbell Side Bend|D1u|Hold one bell beside thigh. Bend slightly toward it and return to upright
cable_side_bend|Cable Side Bend|C2u|Stand beside a low pulley. Bend away from stack then return slowly
@pelvis gm ql tv
hip_hike|Hip Hike|W1ur|Stand on one foot at edge of low step. Lower free hip slightly then return to level
single_leg_bridge_march|Single-Leg Bridge March|N2ur|Lift hips into bridge. Alternate lifting one foot while keeping pelvis still
@neck dc
chin_nod|Chin Nod|N1t|Lie with head supported. Make a tiny yes motion then hold without lifting head
neck_flexion_isometric|Neck Flexion Isometric|N1t|Sit tall with palm against forehead. Gently press forward without moving||dc sc
neck_extension_isometric|Neck Extension Isometric|N1t|Rest head against folded towel on wall. Press back very gently without tilting||sn ce
neck_side_hold|Neck Side Hold|N1ut|Place palm above ear. Press lightly sideways without tilting head||sc sn ce`;
const equipment={B:'Barbell',D:'Dumbbell',K:'Kettlebell',C:'Cable',S:'Smith machine',N:'No equipment',R:'Resistance band',W:'Bodyweight',P:'Plate',M:'Machine',G:'Gripper',E:'EZ-bar',T:'Trap bar'};
const list=s=>s?s.split(' '):[];
const groups={},muscles={},types={},items=[],byId={};
let parent,pattern,primary;
for(const row of anatomy.split('\n')){
 if(row.startsWith('#')){
   const [id,name,subtitle,zone,training,myth,ref]=row.slice(1).split('|');
   parent=id;groups[id]={id,name,subtitle,zone,training,myth,ref,ids:[]};
 }else{
   const [id,name,latin,location,action,assist,joints,tags='',zone=groups[parent].zone]=row.split('|');
   if(muscles[id])throw Error(id);
   muscles[id]={id,name,latin,location,action,assist,joints,tags,parent,zone};
   groups[parent].ids.push(id)
 }
}
for(const [id,more] of Object.entries({back:'tm inf',hips:'rf gm ga gp gn',core:'ql mf',forearms:'br',neck:'tu'}))groups[id].ids.push(...list(more));
for(const row of patterns.split('\n')){
 const [id,kind,movement,action,secondary,stable,cue,error,safety]=row.split('|');
 types[id]={kind,movement,action,secondary:list(secondary),stable:list(stable),cue,error,safety}
}
const shortNames={pc:'Upper chest',pm:'Mid chest',pl:'Lower chest',tl:'Long triceps head',bl:'Long biceps head',bs:'Short biceps head',ti:'Medial triceps head',to:'Lateral triceps head',lu:'Upper lats',ll:'Lower lats'};
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const specific={
  'Incline Dumbbell Bench Press':['Moderate','Inclining the bench shifts the press toward shoulder flexion and can bias clavicular fibers. Higher angles involve more front delt. One press trial found greater growth at one upper site. The exact angle and dumbbell effect remain uncertain.','bench'],
  'Incline Bench Press':['Moderate','A training study found a difference at the upper measurement site, with similar results at two others. A steep incline increases the shoulder flexion demand.','bench'],
  'Overhead Cable Extension':['Moderate','Arm elevation lengthens the long head. A cable trial found greater growth overhead than with the upper arm at the side.','tri'],
  'Seated Leg Curl':['Moderate','Hip flexion lengthens the two-joint hamstrings. One trial favored seated over prone training for those muscles.','ham'],
  'Standing Calf Raise':['Moderate','The straighter knee lengthens gastrocnemius. A trial found more gastrocnemius growth than seated training, with similar soleus changes.','calf'],
  'Hip Thrust':['Moderate','A nine-week trial found similar glute growth from hip thrusts and squats. The strength gains depended on which lift was practiced.','glute'],
  'Preacher Curl':['Limited','A trial found greater changes near the elbow with preacher curls. This measurement cannot establish selective short-head growth.','curl'],
  'Incline Dumbbell Curl':['Limited','The arm trails the trunk, lengthening both heads at the shoulder. Greater growth near the shoulder in one trial does not prove long-head isolation.','curl']
};
for(const row of (movements+'\n'+moreMovements).split('\n')){
 if(row.startsWith('@')){[pattern,...primary]=list(row.slice(1));continue}
 const [id,name,code,steps,aliases='',target]=row.split('|');
 const p=types[pattern],ids=target?list(target):[...primary];
 const gear=equipment[code[0]],difficulty=['','Beginner','Intermediate','Advanced'][+code[1]];
 const measure=name==='Dumbbell Lateral Raise'?'':code.includes('m')?'distance':code.includes('t')?(code[0]==='D'||code[0]==='K'||code[0]==='P'?'hold':'time'):code.includes('r')?'reps':['wrist','ankle','cuff','grip','rot','bend','reach','scap','flex','raise','rear','abd','add','crunch','resist','scap','grip','ankle'].includes(pattern)?'load':'';
 const full=measure===''||measure==='load';
 const emphasis=[...(!measure?['General strength']:[]),...(full?['Hypertrophy']:[]),...(!full||+code[1]===1?['Muscular endurance']:[]),...(['Stabilization','Carry','Anti-extension','Anti-rotation','Anti-lateral flexion','Pelvic stabilization'].includes(p.movement)||code.includes('u')?['Stability']:[])];
 if(/Romanian|Stiff-Legged|Seated Leg Curl|Incline Dumbbell Curl|Bayesian|Overhead .*Extension|Reverse Nordic|Deep Squat|Good Morning/.test(name))emphasis.push('Lengthened-position loading');
 if(/Hip Thrust|Glute Bridge|Kickback|Frog Pump|Band Pushdown/.test(name))emphasis.push('Shortened-position loading');
 const tools=[gear];
 if(/Rear-Delt Row|Side-Lying Lateral|Dumbbell Row|Hip Thrust$/.test(name)&&code[0]!=='M')tools.push('Bench');
 if(name==='Wrist Roller')tools.push('Wrist roller');
 if(name==='Wall Sit'||name==='Wall Slide')tools.push('Wall');
 if(name==='Incline Push-Up')tools.push('Stable platform');
 if(name==='Feet-Elevated Push-Up')tools.push('Stable platform');
 if(name==='Inverted Row')tools.push('Fixed bar');
 if(name==='Decline Crunch')tools.push('Decline bench');
 if(name==='Z Press')tools.push('Rack');
 if(name==='T Bar Row'||name==='Half-Kneeling Landmine Press')tools.push('Landmine attachment');
 if(['N','W'].includes(code[0])&&!tools.includes('Bodyweight'))tools.push('Bodyweight');
 if(/Incline Dumbbell|Spider Curl|Decline Dumbbell/.test(name))tools.push('Adjustable bench');
 if(/^(?!Incline|Decline).*Bench Press|Dumbbell Fly|Skull Crusher|Dumbbell Pullover|Prone [TY] Raise/.test(name)&&!tools.includes('Adjustable bench'))tools.push('Bench');
 if(/^(Pull-Up|Chin-Up|Neutral-Grip Pull-Up|Dead Hang|Hanging|Scapular Pull)/.test(name))tools.push('Pull-up bar');
 if(/Ab Wheel/.test(name))tools.push('Ab wheel');
 if(/Carry/.test(name)&&code[0]==='D')tools.push('Pair of dumbbells');
 if(/Incline Bench|Smith Incline|Decline Bench|Chest-Supported|Prone Y/.test(name))tools.push('Adjustable bench');
 if(/Chest Dip|Triceps Dip/.test(name))tools.push('Parallel bars');
 if(/Step-Up|Step-Down|Bulgarian/.test(name))tools.push('Stable platform');
 if(/Preacher Curl/.test(name))tools.push('Preacher bench');
 if(name==='Scapular Dip')tools.push('Parallel bars');
 const side=code.includes('u')?'Unilateral':'Bilateral';
 const group=muscles[ids[0]].parent;
 let secondary=p.secondary.filter(k=>!ids.includes(k));
 if(pattern==='press'){
   if(ids.includes('pc')||ids.includes('pl'))secondary.push(...['pc','pm','pl'].filter(k=>!ids.includes(k)));
   if(ids.includes('tl'))secondary=['da','pc'];
 }
 if(pattern==='curl'&&ids.includes('br'))secondary=['bl','bs'];
 if(pattern==='cuff'&&ids.includes('sub'))secondary=['pm'];
 if(pattern==='extend')secondary=[]; // Anconeus assists, outside the tracked directory.
 if(pattern==='fly')secondary.push(...['pc','pm','pl'].filter(k=>!ids.includes(k)));
 if(pattern==='knee')secondary=[];
 if(pattern==='add')secondary=['gc','ad','am','ab','pe'].filter(k=>!ids.includes(k));
 if(pattern==='abd'&&ids.includes('gr'))secondary=['gi'];
 if(pattern==='grip'&&ids[0]==='fe')secondary=['we'];
 if(pattern==='hip'&&name==='Frog Pump')secondary=['gr'];
 if(pattern==='squat'&&!ids.includes('rf'))secondary.push('rf');
 if(pattern==='split')secondary.push(...['rf','vi','vm','vl'].filter(k=>!ids.includes(k)));
 if(pattern==='ankle')secondary=ids.includes('tp')?[]:ids.includes('fl')?[]:['fl'];
 if(pattern==='ankle'&&ids[0]==='ts')secondary=[];
 if(pattern==='wrist'&&ids.includes('fe'))secondary=[];
 if(pattern==='neck')secondary=ids.includes('ce')?[]:['dc'].filter(k=>!ids.includes(k));
 if(name==='Seated Calf Raise')secondary.push('cm','cl');
 if(name==='Lateral Band Walk')secondary.push('gu');
 if(name==='Scapular Dip')secondary=['td'];
 if(name==='Chin Nod')secondary=[];
 if(name==='Wall Sit')secondary=['gu','gi'];
 if(name==='Hip Hike')secondary=['oi','oe'];
 if(name==='Single-Leg Bridge March')secondary=['gi','gu','hl','sm','st'];
 secondary=[...new Set(secondary)].filter(k=>!ids.includes(k));
 const stable=(name==='Bottoms-Up Kettlebell Hold'?['su','inf']:name==='Hip Hike'?['ga','gp']:pattern==='ankle'?['so']:pattern==='wrist'?['ws']:pattern==='neck'?['tu']:p.stable).filter(k=>!ids.includes(k)&&!secondary.includes(k));
 if(name==='Bench Press')tools.push('Rack');
 const instructions=steps.split('. ');instructions.push(['time','hold'].includes(measure)?'Breathe normally, then ease out of the hold.':measure==='distance'?'Stop under control and return the load to the ground.':'Return under control and reset before the next rep.' );
 const alternativeNames=aliases?aliases.split(','):[];
 const common={'Dumbbell Bench Press':'Flat Dumbbell Press','Dumbbell Curl':'Standing Supinated Dumbbell Curl','Reverse Pec Deck':'Rear Delt Machine','Serratus Punch':'Dumbbell Serratus Punch','Preacher Curl':'EZ-Bar Preacher Curl','Single-Arm Cable Row to Hip':'Lat-Focused Cable Row','Tricep Pushdown':'Cable Elbow Extension','Rear-Delt Row':'Rear Deltoid Row','Skull Crusher':'Lying Triceps Extension','Barbell Curl':'Standing Barbell Curl','Front Raise':'Dumbbell Front Raise','Romanian Deadlift':'RDL','Dumbbell Lateral Raise':'Side Delt Raise','Pull-Up':'Pullup','Deadlift':'Conventional Deadlift'}[name];
 if(common&&!alternativeNames.includes(common))alternativeNames.push(common);
 const action=({'Incline Dumbbell Bench Press':'Shoulder flexion and horizontal adduction with elbow extension','Incline Bench Press':'Shoulder flexion and horizontal adduction with elbow extension','Chin Nod':'Gentle upper cervical flexion','Scapular Dip':'Scapular depression','Clamshell':'Hip external rotation','Standing Band Hip Rotation':'Hip external rotation','Wall Sit':'Static knee and hip extension effort','Wrist Curl':'Wrist flexion','Reverse Wrist Curl':'Wrist extension','Tibialis Raise':'Ankle dorsiflexion','Band Dorsiflexion':'Ankle dorsiflexion','Deadlift':'Hip and knee extension with trunk bracing','Band Finger Extension':'Finger extension','Hip Hike':'Pelvic elevation'})[name]||p.action;
 const e={id,name,aliases:alternativeNames,pattern,group,primary:ids,secondary,stable,tools,difficulty,kind:p.kind,movement:p.movement,action,side,measure,emphasis,instructions,cue:p.cue,error:p.error,safety:p.safety,evidence:specific[name]||['Biomechanical',groups[group].training,groups[group].ref]};
 if(byId[id])throw Error(id);items.push(e);byId[id]=e;
}
const otherNames={sled_leg_press:['45 degree leg press','45° Leg Press','Horizontal Leg Press','Vertical Leg Press','Plate Loaded Leg Press'],bench_press:['Barbell Bench Press','Flat Barbell Bench Press'],incline_bench_press:['Incline Barbell Bench Press'],decline_bench_press:['Decline Barbell Bench Press'],smith_machine_bench_press:['Smith Machine Flat Bench Press'],smith_incline_press:['Smith Machine Incline Bench Press'],horizontal_cable_fly:['Cable Chest Fly'],feet_elevated_push_up:['Decline Push-Up'],chest_dip:['Chest-Focused Dip'],bent_over_row:['Barbell Bent-Over Row'],dumbbell_row:['Single-Arm Dumbbell Row'],chest_supported_row:['Chest-Supported Dumbbell Row'],wide_grip_row:['Wide-Grip Cable Row'],single_arm_kneeling_pulldown:['Single-Arm Lat Pulldown'],shoulder_press:['Standing Barbell Overhead Press'],dumbbell_shoulder_press:['Seated Dumbbell Shoulder Press'],cable_lateral_raise:['Cable Side Raise','Single Arm Cable Lateral Raise'],reverse_fly:['Dumbbell Rear Delt Fly'],cable_reverse_fly:['Cable Rear Delt Fly'],skull_crusher:['Skullcrusher'],triceps_dip:['Triceps Focused Dip'],dumbbell_triceps_kickback:['Triceps Kickback'],single_leg_leg_press:['Single Leg Press'],supported_sissy_squat:['Sissy Squat'],hip_thrust:['Barbell Hip Thrust'],cable_kickback:['Cable Glute Kickback'],seated_hip_adduction:['Hip Adduction Machine'],band_dorsiflexion:['Resisted Ankle Dorsiflexion'],resisted_pronation:['Wrist Pronation'],resisted_supination:['Wrist Supination'],band_finger_extension:['Finger Extension'],weighted_plank:['Loaded Plank'],romanian_deadlift:['Romanian DL']};
for(const e of items){
 e.aliases.push(...(otherNames[e.id]||[]));
 if(e.name.startsWith('Assisted '))e.measure='assist';
 else if(/^Weighted (Chest Dip|Pull-Up|Chin-Up|Triceps Dip|Push-Up)$/.test(e.name))e.measure='added';
 else if(e.name==='Walking Lunge for Distance')e.measure='meters';
 else if(e.name==='Kneeling Cable Anti-Extension Hold')e.measure='hold';
 else if(e.measure==='reps'&&e.tools.includes('Resistance band'))e.measure='band';
 else if(e.measure==='reps'&&e.tools[0]==='Bodyweight')e.measure='body';
 if(/Clean Pull|High Pull|Push Press|Upright Row|Russian Twist|Landmine Rotation|Weighted Crunch/.test(e.name))e.measure='load';
 if(/Weighted (Pull-Up|Chin-Up)/.test(e.name))e.tools.push('Pull-up bar','Dip belt');
 if(e.id==='weighted_plank'||e.id==='weighted_push_up')e.tools=['Weighted vest','Bodyweight'];
 if(/Sled Push|Sled Drag/.test(e.name)){e.tools=['Sled'];e.action='Hip and knee extension against sled resistance';e.cue='Keep a steady pace';e.safety='Keep the lane clear';e.instructions[2]='Slow to a stop before releasing the sled.'}
 if(e.measure==='meters')e.instructions[2]='Finish standing with feet together.';
 if(e.name.includes('High Pull')||e.name==='Clean Pull'){e.safety='Learn the pull with qualified coaching and light loads first.';e.action='Explosive hip and knee extension with shoulder elevation'}
 capabilities(e)
}
const index=new Map(items.map(e=>[normalize(e.name),e]));
for(const e of items)for(const n of e.aliases)if(!index.has(normalize(n)))index.set(normalize(n),e);
function find(name){return index.get(normalize(name||''))}
function muscleText(m){const g=groups[m.parent];return normalize([m.name,m.latin,m.tags,g.name,g.subtitle].join(' '))}
function match(text,q){
 const words=normalize(q).split(' ').filter(w=>!['exercises','exercise','workouts'].includes(w));
 const phrase=words.join(' ').replace(/s$/,'');
 if(/^(upper|lower|middle|inner|outer|rear|long|short) /.test(phrase)&&words.length===2)return text.includes(phrase);
 return words.every(w=>(' '+text).includes(' '+w.replace(/s$/,'')))
}
for(const e of items){
 e.search=normalize([e.name,...e.aliases,...e.tools,e.movement,e.kind,...e.primary.map(k=>muscleText(muscles[k])),e.tools.includes('Dumbbell')?'db':''].join(' '));
 e.alternatives=items.filter(x=>x!==e&&(x.primary.some(k=>e.primary.includes(k))||x.pattern===e.pattern)).sort((a,b)=>score(b)-score(a)).slice(0,3).map(x=>x.id);
 function score(x){if(e.name==='Incline Dumbbell Bench Press'&&['Incline Bench Press','Incline Machine Press','Low-to-High Cable Fly'].includes(x.name))return 100;return (x.pattern===e.pattern?3:0)+x.primary.filter(k=>e.primary.includes(k)).length*4}
}
function addCustom(x){
 if(!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||!Object.hasOwn(modes,x.measure)||!muscles[x.primary]||!/^user_[a-z0-9_-]+$/.test(x.id)||byId[x.id]||find(x.name))return;
 const group=muscles[x.primary].parent;
 const e=capabilities({custom:true,id:x.id,name:x.name,measure:x.measure,aliases:x.aliases||[],primary:[x.primary],secondary:(x.secondary||[]).filter(k=>muscles[k]&&k!==x.primary),stable:[],tools:[x.gear],group,pattern:'custom',side:x.side||'Bilateral',action:x.motion||'Self-defined',kind:'Custom',movement:x.motion||'Custom',difficulty:'Personal',emphasis:[],instructions:[x.notes||'No instructions saved.'],cue:'Follow your saved technique notes',error:'Changing the setup between comparisons',safety:'Choose a controlled range',evidence:['User entry','Muscle assignment supplied by you.',groups[group].ref],alternatives:items.filter(v=>v.primary.includes(x.primary)).slice(0,3).map(v=>v.id)});
 e.search=normalize([e.name,...e.aliases,e.tools[0],e.movement,muscleText(muscles[x.primary])].join(' '));items.push(e);byId[x.id]=e;
 for(const n of [e.name,...e.aliases])if(!find(n))index.set(normalize(n),e)
}
return {groups,muscles,items,byId,references,find,match,normalize,muscleText,shortNames,addCustom};
})();


