/* Role 9 — AI Emergency Simulation Engine (UC-10, UC-20, UC-21, UC-22).
   Implements 5-state / 7-state Scenario lifecycle, critical medical error handling (TC-03),
   step timeout handling (TC-04), cached fallback scenarios (NFR-AI-04 / TC-05),
   zero-PII generation context (NFR-AI-07), and 3-run adaptive difficulty (NFR-AI-08).
   All scenarios are fictional educational exercises; specialist validation required before clinical use. */

const AI_ENGINE_META = {
  modelVersion: 'Role9-Deterministic-1.0',
  genTimeoutMs: 3000,   // NFR-AI-01 / NFR-AI-04
  evalTimeoutMs: 2000,  // NFR-AI-02 / TC-05
  stepTimeLimitSec: 45, // TC-04 step countdown
};

const SCENARIO_STATES = {
  GENERATING: 'Generating',
  READY: 'Ready',
  AWAITING_ACTION: 'AwaitingAction',
  PAUSED: 'Paused',
  EVALUATING: 'Evaluating',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  ABANDONED: 'Abandoned',
};

const makeStep = (question, context, options, answer, criticalIndex, hint, right, wrong, criticalFeedback, ideal, patientOk, patientWarn, patientCritical) => ({
  question,
  context,
  options,
  answer,
  criticalIndex,
  hint,
  right,
  wrong,
  criticalFeedback,
  ideal,
  patientOk: patientOk || 'Patient condition stabilized.',
  patientWarn: patientWarn || 'Response delayed; monitor closely.',
  patientCritical: patientCritical || 'Critical safety error — patient or rescuer at immediate risk.',
});

const SCENARIO_BANK = [
  /* ===================== CPR ===================== */
  {
    id: 'cpr-beg-1', topic: 'CPR', difficulty: 'Beginner',
    title: 'CPR · Unresponsive person at the sports hall',
    steps: [
      makeStep(
        'What is your very first action?',
        'A person has collapsed near the entrance of the sports hall. A loose electrical cable is sparking nearby.',
        ['Run straight to the person and start chest compressions.', 'Check the scene for hazards before approaching.', 'Ask a bystander to drag the person away while power is still on.'],
        1, 0,
        'Always verify rescuer safety before touching the person.',
        'Checking from a safe position prevents you from becoming a second casualty.',
        'Asking an untrained bystander to move someone near a live cable still puts people in danger. Secure the hazard first.',
        'Critical error: Approaching a live electrical hazard without securing power risks electrocution for both rescuer and victim.',
        'Check scene safety and neutralize electrical hazards first',
        'Area checked safely; power source identified.',
        'Hazard still present; rescuer safety delayed.',
        'Rescuer exposed to live electrical hazard.'
      ),
      makeStep(
        'The power is off and the area is safe. The person does not respond when tapped and shouted at. What next?',
        'You checked for normal breathing and see none. Bystanders are standing nearby.',
        ['Give the person sips of water to wake them up.', 'Call emergency services immediately and send a bystander for an AED.', 'Wait 5 minutes to see if they wake up on their own.'],
        1, 0,
        'Unresponsive and not breathing normally requires immediate emergency activation.',
        'Calling emergency services early and retrieving an AED dramatically improves survival.',
        'Waiting wastes critical minutes while the brain lacks oxygen. Activate emergency services immediately.',
        'Critical error: Giving fluids to an unresponsive person causes airway obstruction and aspiration.',
        'Activate emergency services and request an AED immediately',
        'Emergency services dispatched; AED on the way.',
        'Delayed activation increases risk of irreversible harm.',
        'Airway compromised by giving liquid to an unresponsive person.'
      ),
      makeStep(
        'Emergency services are on the way and the dispatcher instructs you to begin chest compressions. How do you proceed?',
        'The adult victim is lying flat on a firm floor and is not breathing normally.',
        ['Place heel of hands on the center of the chest and push hard and fast (100–120/min).', 'Press gently on the stomach to stimulate breathing.', 'Pause every 5 seconds to check if the ambulance has arrived.'],
        0, 1,
        'Compressions belong on the center of the chest at a steady rhythm.',
        'Continuous, firm chest compressions at 100–120 per minute keep blood circulating to vital organs.',
        'Frequent long pauses drop blood pressure and perfusion. Minimize interruptions in compressions.',
        'Critical error: Pressing on the abdomen instead of the sternum provides no cardiac circulation and risks internal injury.',
        'Deliver steady chest compressions on the center of the chest at 100–120/min',
        'Circulation supported until AED and responders arrive.',
        'Interruptions reduced circulation effectiveness.',
        'No effective circulation; internal abdominal injury risk.'
      ),
    ],
  },
  {
    id: 'cpr-int-1', topic: 'CPR', difficulty: 'Intermediate',
    title: 'CPR · Sudden collapse with AED arrival at campus library',
    steps: [
      makeStep(
        'The scene is safe and a bystander brings an AED while you are doing compressions. What should you do?',
        'The victim remains unresponsive and not breathing normally.',
        ['Ignore the AED until paramedics arrive.', 'Turn on the AED immediately and follow its voice prompts.', 'Place the AED pads over thick wet clothing to save time.'],
        1, 2,
        'AEDs are designed for immediate bystander use on bare, dry skin.',
        'Powering on the AED right away and following prompts minimizes time to defibrillation.',
        'Delaying AED use lowers survival chances with every passing minute.',
        'Critical error: Applying pads over wet clothing prevents effective shock delivery and creates a burn/arcing hazard.',
        'Power on the AED and attach pads to a bare, dry chest',
        'AED analyzing rhythm properly.',
        'Defibrillation delayed.',
        'Unsafe pad placement prevented proper analysis and risked arcing.'
      ),
      makeStep(
        'The AED announces "Shock advised. Stand clear." What is the correct action?',
        'A bystander is still holding the victim’s shoulder to comfort them.',
        ['Ensure everyone is clear of the victim before pressing the shock button.', 'Keep doing chest compressions while delivering the shock.', 'Turn off the AED so nobody gets startled.'],
        0, 1,
        'Nobody may touch the patient during shock delivery.',
        'Confirming everyone is visually and verbally clear keeps rescuers safe while delivering life-saving defibrillation.',
        'Turning off the AED cancels a life-saving defibrillation attempt.',
        'Critical error: Touching the patient during shock delivery can electrocute the rescuer.',
        'Clear all bystanders before delivering the AED shock',
        'Safe shock delivered without rescuer injury.',
        'Shock was aborted unnecessarily.',
        'Rescuer shocked due to physical contact during discharge.'
      ),
      makeStep(
        'The shock has been delivered. What should you do immediately afterward?',
        'The AED prompts you to continue care until emergency services take over.',
        ['Resume chest compressions immediately for 2 minutes until the next AED prompt.', 'Remove the AED pads right away.', 'Sit the victim upright immediately to help them breathe.'],
        0, 2,
        'The heart still needs manual circulation immediately after defibrillation.',
        'Immediate chest compressions maintain blood flow while the heart recovers a coordinated rhythm.',
        'Leave the AED pads attached so the device can re-analyze after 2 minutes.',
        'Critical error: Sitting up an unresponsive cardiac arrest victim halts CPR and compromises the airway.',
        'Resume compressions immediately and keep AED pads attached',
        'Consistent post-shock perfusion maintained until EMS arrival.',
        'Pad removal delayed rhythm re-analysis.',
        'CPR interrupted and airway compromised.'
      ),
    ],
  },
  {
    id: 'cpr-adv-1', topic: 'CPR', difficulty: 'Advanced',
    title: 'CPR · Two-rescuer fatigue & gasping breaths at community track',
    steps: [
      makeStep(
        'A runner collapses on the track and makes occasional gasping sounds (agonal gasps). How do you interpret this?',
        'The runner is unresponsive to voice and shoulder tap.',
        ['Normal breathing is present — place them on their side and wait.', 'Agonal gasps are NOT normal breathing; call emergency services and begin CPR.', 'Offer an energy drink to restore blood sugar.'],
        1, 2,
        'Occasional gasping after collapse is a classic sign of cardiac arrest.',
        'Recognizing agonal gasps as abnormal breathing prevents fatal delays in starting CPR.',
        'Waiting when agonal gasps occur delays CPR during cardiac arrest.',
        'Critical error: Attempting to pour fluids into an unresponsive arrest victim causes aspiration.',
        'Recognize agonal gasps as cardiac arrest and start CPR immediately',
        'Cardiac arrest recognized early; CPR initiated.',
        'Critical delay in recognizing cardiac arrest.',
        'Severe airway aspiration risk in unresponsive victim.'
      ),
      makeStep(
        'After 2 minutes of compressions, you feel fatigued and a trained teammate is beside you. What is best practice?',
        'EMS is 6 minutes away; the AED has just completed a rhythm check.',
        ['Continue alone without switching so you keep control.', 'Switch compressors every 2 minutes with less than 5 seconds interruption.', 'Stop compressions for 1 minute so both rescuers can rest.'],
        1, 2,
        'Fatigue reduces compression depth rapidly after 2 minutes.',
        'Rotating compressors every 2 minutes preserves high-quality compression depth and rate.',
        'Continuing while exhausted leads to shallow, ineffective compressions.',
        'Critical error: Stopping compressions for a full minute causes complete loss of brain and coronary perfusion.',
        'Rotate compressors every 2 minutes with minimal pause (<5 s)',
        'High-quality compressions sustained across rescuers.',
        'Compression quality declined due to fatigue.',
        'Prolonged pause caused critical drop in perfusion.'
      ),
      makeStep(
        'Before EMS arrives, the victim begins moving and breathing normally. What is your next step?',
        'The AED pads are still in place and the victim is groaning and breathing steadily.',
        ['Stop compressions, keep AED pads attached, place in recovery position if safe, and monitor closely.', 'Remove AED pads and let them walk home.', 'Continue chest compressions anyway until the ambulance doors open.'],
        0, 2,
        'Once normal breathing returns, protect the airway and remain ready if arrest recurs.',
        'Monitoring breathing with pads attached lets you react instantly if the victim stops breathing again.',
        'Letting a post-arrest patient walk away risks sudden re-collapse without medical care.',
        'Critical error: Performing forceful compressions on a responsive, normally breathing person causes chest trauma.',
        'Monitor breathing in recovery position with AED pads left on until EMS arrives',
        'Airway protected and patient monitored safely until EMS handover.',
        'Premature discharge risked sudden re-arrest.',
        'Unnecessary chest trauma inflicted on breathing patient.'
      ),
    ],
  },

  /* ===================== BLEEDING ===================== */
  {
    id: 'bleeding-beg-1', topic: 'Bleeding', difficulty: 'Beginner',
    title: 'Bleeding · Deep forearm cut in the workshop',
    steps: [
      makeStep(
        'A student has a heavily bleeding cut on the forearm. What is your first priority?',
        'The area is clear of broken glass; a first-aid kit with clean gauze and gloves is within reach.',
        ['Apply firm, direct pressure over the wound with a clean cloth or sterile gauze.', 'Wash the deep wound under hot running water for 10 minutes first.', 'Leave the wound uncovered so air can clot the blood.'],
        0, 2,
        'Stopping blood loss quickly is the top priority.',
        'Firm, continuous direct pressure over a sterile pad is the primary method to control external bleeding.',
        'Hot water increases blood flow and delays pressure control.',
        'Critical error: Leaving severe active bleeding uncovered leads to rapid blood loss and shock.',
        'Apply firm direct pressure using sterile gauze or a clean cloth',
        'Direct pressure applied; bleeding slowing.',
        'Bleeding persisted during delayed pressure.',
        'Uncontrolled hemorrhage accelerating toward shock.'
      ),
      makeStep(
        'Blood soaks through the first gauze pad. What should you do?',
        'The bleeding is slowing slightly, but the initial dressing is saturated.',
        ['Peel off the soaked pad to inspect the cut and start over.', 'Add another clean pad directly on top and maintain firm pressure.', 'Tie a thin wire tightly around the wrist.'],
        1, 2,
        'Removing the first pad disrupts any clot forming on the wound.',
        'Stacking fresh dressings on top preserves early clotting while keeping continuous pressure.',
        'Pulling away the first dressing tears away forming clots and restarts heavy bleeding.',
        'Critical error: Using thin wire causes severe tissue, nerve, and vascular damage.',
        'Layer additional clean dressings on top without removing the first pad',
        'Clotting preserved; bleeding coming under control.',
        'Clot disrupted; bleeding resumed.',
        'Severe tissue and nerve injury from improvised wire.'
      ),
      makeStep(
        'The learner looks pale, dizzy, and shivery while waiting for help. What should you do?',
        'Emergency services have been called and bleeding is now controlled under a firm bandage.',
        ['Have them lie flat, keep them warm with a jacket, and monitor breathing until EMS arrives.', 'Ask them to stand up and walk around to improve circulation.', 'Give them a large hot coffee to raise alertness.'],
        0, 2,
        'These are classic warning signs of shock.',
        'Lying flat, preventing heat loss, and monitoring responsiveness help stabilize a patient showing shock signs.',
        'Standing up can cause sudden fainting and head injury when blood volume is low.',
        'Critical error: Giving hot caffeine or fluids to a shock patient risks vomiting and delays emergency surgical care.',
        'Keep the person lying down, warm, and monitored for shock until EMS arrives',
        'Shock managed calmly until EMS arrival.',
        'Fainting risk increased while upright.',
        'Aspiration/surgical complication risk from oral fluids in shock.'
      ),
    ],
  },
  {
    id: 'bleeding-int-1', topic: 'Bleeding', difficulty: 'Intermediate',
    title: 'Bleeding · Embedded glass fragment in the calf',
    steps: [
      makeStep(
        'A runner has a visible piece of glass embedded in the calf with steady bleeding around it. What do you do?',
        'The object is lodged firmly in the wound.',
        ['Pull the glass out quickly so you can press flat on the wound.', 'Leave the object in place and apply pressure around the edges using bulky dressings.', 'Press directly down onto the top of the glass shard.'],
        1, 0,
        'An embedded object may be plugging a damaged blood vessel.',
        'Stabilizing around the embedded object controls bleeding without causing deeper tearing.',
        'Pressing straight down pushes the shard deeper into tissue and vessels.',
        'Critical error: Removing an embedded object can unleash massive uncontrolled internal and external hemorrhage.',
        'Leave embedded objects in place and pad around them',
        'Object stabilized; surrounding bleeding controlled.',
        'Shard pushed deeper; increased tissue pain.',
        'Severe hemorrhage triggered by removing embedded object.'
      ),
      makeStep(
        'How should you bandage the built-up dressings around the embedded object?',
        'Gauze rolls are placed on either side of the glass shard to build a protective cushion.',
        ['Wrap firmly over the padding on both sides without pressing on the object itself.', 'Wrap loosely so the bandage slides off easily.', 'Twist the glass gently while wrapping to align it.'],
        0, 2,
        'The bandage should immobilize the padding without moving the object.',
        'Securing the padding prevents movement and holds indirect pressure around the wound.',
        'A loose bandage cannot stabilize the object or maintain pressure.',
        'Critical error: Moving an embedded object worsens internal lacerations and bleeding.',
        'Secure bulky padding around the object without shifting it',
        'Dressing secure and object immobilized.',
        'Bandage slipped; re-application needed.',
        'Object shifted, aggravating deep vessel injury.'
      ),
      makeStep(
        'After bandaging, the toes below the dressing feel cold and numb. What should you do?',
        'EMS is 5 minutes away and bleeding has stopped.',
        ['Check circulation below the bandage and slightly loosen the wrap if too tight while keeping padding stable.', 'Ignore it because numbness is always harmless.', 'Remove the entire dressing and pull out the glass now.'],
        0, 2,
        'Bandages should control bleeding without cutting off distal circulation.',
        'Checking distal warmth and sensation ensures the limb stays perfused while awaiting medical care.',
        'Ignoring signs of impaired circulation risks ischemic limb damage.',
        'Critical error: Removing the object and dressing restarts severe bleeding.',
        'Check distal circulation and adjust wrap tightness without disturbing the object',
        'Circulation restored while wound stays protected.',
        'Distal circulation remained compromised.',
        'Uncontrolled hemorrhage restarted.'
      ),
    ],
  },
  {
    id: 'bleeding-adv-1', topic: 'Bleeding', difficulty: 'Advanced',
    title: 'Bleeding · Severe arterial limb hemorrhage outdoors',
    steps: [
      makeStep(
        'Bright red blood is spurting rhythmically from an upper thigh wound and direct pressure alone is not stopping it. What is indicated?',
        'A commercial windlass tourniquet is available in the trauma kit and EMS is en route.',
        ['Apply the commercial tourniquet 5–7 cm above the wound (not over a joint) and tighten until bleeding stops.', 'Wait to see if direct pressure works after 15 more minutes.', 'Apply the tourniquet directly over the knee joint.'],
        0, 1,
        'Life-threatening extremity hemorrhage unresponsive to direct pressure requires rapid tourniquet control.',
        'Placing a tourniquet high/above the wound on a single-bone limb segment stops life-threatening arterial bleeding.',
        'Placing a tourniquet over a joint fails to compress the artery effectively.',
        'Critical error: Delaying hemorrhage control during spurting arterial bleeding can be fatal within minutes.',
        'Apply a commercial tourniquet above the wound until bleeding ceases',
        'Life-threatening arterial bleeding controlled.',
        'Ineffective placement over joint; bleeding continues.',
        'Rapid exsanguination from untreated arterial bleed.'
      ),
      makeStep(
        'The bleeding has completely stopped after tightening the tourniquet. What must you record immediately?',
        'The patient is conscious and EMS is 8 minutes away.',
        ['Note and clearly mark the exact time the tourniquet was applied.', 'Loosen the tourniquet every 2 minutes to let blood flow.', 'Cover the tourniquet completely under blankets and do not mention it to EMS.'],
        0, 1,
        'Emergency doctors need the exact application time and the tourniquet must stay tight.',
        'Recording the exact time informs hospital surgeons, and leaving the tourniquet visible prevents oversight.',
        'Hiding a tourniquet delays essential handoff information for trauma teams.',
        'Critical error: Loosening an effective tourniquet in the field causes renewed massive blood loss and fatal shock.',
        'Record application time clearly and keep the tourniquet visible and tight',
        'Time documented; hemorrhage remains controlled.',
        'Delayed handoff clarity for EMS.',
        'Catastrophic re-bleeding after loosening tourniquet.'
      ),
      makeStep(
        'While waiting for EMS, how do you care for the patient?',
        'The tourniquet is secure and bleeding has stopped.',
        ['Keep the patient warm, reassure them, monitor breathing/responsiveness, and relay tourniquet time to EMS.', 'Give them painkillers and water from a backpack.', 'Remove the tourniquet once they say it hurts.'],
        0, 2,
        'A properly applied tourniquet is painful, which is expected—never remove it in the field.',
        'Preventing hypothermia and monitoring airway/breathing are essential components of trauma shock care.',
        'Avoid oral medication or fluids before emergency surgical evaluation.',
        'Critical error: Removing the tourniquet due to pain causes immediate return of fatal arterial hemorrhage.',
        'Prevent hypothermia, monitor vitals, and hand off tourniquet time to EMS',
        'Patient stabilized and handed off cleanly to EMS.',
        'Oral intake complicated trauma care.',
        'Arterial hemorrhage resumed after premature tourniquet removal.'
      ),
    ],
  },

  /* ===================== BURNS ===================== */
  {
    id: 'burns-beg-1', topic: 'Burns', difficulty: 'Beginner',
    title: 'Burns · Boiling water scald in the campus kitchen',
    steps: [
      makeStep(
        'A student splashes boiling water onto their forearm. The skin is red and beginning to blister. What should you do first?',
        'The kettle is already turned off and cold running tap water is next to you.',
        ['Cool the burn under cool (not icy) running water for up to 20 minutes.', 'Pack ice cubes directly onto the burn to numb the pain.', 'Spread butter or toothpaste over the burn to soothe it.'],
        0, 2,
        'Cool running water removes residual heat safely from the tissue.',
        'Cool running water for up to 20 minutes reduces heat damage, swelling, and pain.',
        'Direct ice can cause additional frostbite/ischemic damage to burned skin.',
        'Critical error: Applying butter or toothpaste traps heat inside the tissue and introduces severe infection risk.',
        'Cool the scald under cool running water for up to 20 minutes',
        'Tissue cooling started promptly; pain easing.',
        'Ice increased risk of secondary tissue damage.',
        'Heat trapped and wound contaminated by household substance.'
      ),
      makeStep(
        'While cooling the burn, you notice a tight wristwatch near the scalded skin. What should you do?',
        'The skin is not stuck to the watch, and mild swelling is beginning.',
        ['Gently remove watches, rings, or non-sticking clothing before swelling worsens.', 'Leave the tight watch on until the swelling peaks.', 'Pull off clothing that is stuck firmly to the burned skin.'],
        0, 2,
        'Swelling can turn jewelry into a constricting band, but never rip away stuck fabric.',
        'Removing non-adherent jewelry early prevents circulation loss as the area swells.',
        'Leaving tight jewelry on can restrict blood flow as swelling develops.',
        'Critical error: Pulling off fabric fused to a burn tears away living tissue and causes severe bleeding and infection.',
        'Gently remove jewelry and non-adherent clothing before swelling sets in',
        'Constricting items removed safely.',
        'Swelling increased pressure under jewelry.',
        'Severe skin tearing from ripping adherent fabric.'
      ),
      makeStep(
        'After cooling, how should you cover the blistered forearm burn?',
        'The blisters are intact and the student is comfortable enough to seek medical advice.',
        ['Pop all blisters with a needle so fluid drains out.', 'Cover loosely with clean non-stick dressing or sterile plastic wrap.', 'Wrap tightly with fluffy cotton wool directly on the blisters.'],
        1, 0,
        'Intact blisters act as a natural sterile barrier.',
        'A loose, non-adhesive covering protects the burn from friction and contamination without sticking.',
        'Fluffy cotton fibers stick to weeping burns and cause pain/contamination during removal.',
        'Critical error: Popping burn blisters breaks the protective skin barrier and introduces serious infection.',
        'Leave blisters intact and cover loosely with a non-stick dressing',
        'Burn protected cleanly without damaging blisters.',
        'Cotton fibers adhered to wound surface.',
        'Protective blister barrier ruptured; high infection risk.'
      ),
    ],
  },
  {
    id: 'burns-int-1', topic: 'Burns', difficulty: 'Intermediate',
    title: 'Burns · Chemical splash in a university lab',
    steps: [
      makeStep(
        'A liquid chemical splashes onto a lab partner’s hand and wrist. What is your immediate priority?',
        'Safety gloves and an emergency eyewash/rinse station are right next to you.',
        ['Put on protective gloves and flush the area continuously with plenty of cool running water.', 'Wipe the chemical dry with a bare hand.', 'Apply a vinegar/baking soda home neutralizer directly onto the skin.'],
        0, 2,
        'Dilution with copious running water while protecting yourself is the standard response.',
        'Continuous flushing dilutes and washes away the chemical while gloves protect you from secondary burns.',
        'Using bare hands transfers the corrosive chemical onto the rescuer.',
        'Critical error: Adding another chemical to neutralize a burn triggers an exothermic reaction that causes deeper thermal injury.',
        'Protect yourself and flush continuously with large volumes of cool water',
        'Chemical rapidly diluted; rescuer protected.',
        'Rescuer exposed without protective barrier.',
        'Exothermic chemical reaction worsened tissue burn.'
      ),
      makeStep(
        'The student’s sleeve is soaked with the chemical. What should you do while flushing?',
        'Water is running steadily over the affected limb.',
        ['Carefully remove contaminated clothing and jewelry while flushing, avoiding unaffected skin.', 'Keep the soaked sleeve on so the skin stays covered.', 'Dry the sleeve with a hair dryer.'],
        0, 1,
        'Contaminated fabric continues burning the skin as long as it remains in contact.',
        'Removing contaminated clothing during irrigation stops ongoing chemical exposure.',
        'Heat from a dryer can worsen tissue injury and vaporize chemicals.',
        'Critical error: Leaving chemical-soaked clothing against skin causes continuous deep tissue destruction.',
        'Remove contaminated clothing carefully while continuing irrigation',
        'Ongoing chemical contact eliminated.',
        'Heat worsened skin irritation.',
        'Continued deep chemical burn from soaked garment.'
      ),
      makeStep(
        'After 20+ minutes of flushing, what information should accompany the student to urgent medical care?',
        'The chemical container label (SDS) is sitting safely on the bench.',
        ['Bring the chemical name/Safety Data Sheet (SDS) details and cover loosely with a clean dressing.', 'Tell them no medical review is needed if pain decreased.', 'Wrap the hand tightly in an airtight rubber glove.'],
        0, 2,
        'Clinicians need to know the exact agent because some chemicals cause delayed systemic toxicity.',
        'Sharing the chemical identity/SDS ensures medical staff deliver targeted treatment.',
        'Some chemical burns worsen over hours and always warrant professional medical assessment.',
        'Critical error: Trapping residual chemical inside an airtight glove resumes deep chemical burning.',
        'Cover loosely and provide the chemical name/SDS to medical responders',
        'Medical team received exact chemical details.',
        'Delayed clinical review risked late complications.',
        'Residual chemical trapped against skin.'
      ),
    ],
  },
  {
    id: 'burns-adv-1', topic: 'Burns', difficulty: 'Advanced',
    title: 'Burns · Smoke inhalation & facial burn after stove flare-up',
    steps: [
      makeStep(
        'A person escapes a smoky kitchen with singed nasal hairs, soot around the mouth, and a hoarse voice. What is your top concern?',
        'The fire is contained behind a closed door; the person is awake and coughing.',
        ['Airway swelling from inhalation injury — call emergency services immediately.', 'Treat it as a minor skin burn and advise resting at home.', 'Have them lie flat on their back to relax.'],
        0, 1,
        'Facial soot and voice hoarseness are red flags for thermal airway injury.',
        'Inhalation burns can swell the airway rapidly; immediate EMS activation is critical.',
        'Lying flat can worsen breathing difficulty if airway swelling develops.',
        'Critical error: Dismissing inhalation burn red flags can result in sudden fatal airway closure.',
        'Recognize airway burn signs and activate emergency services immediately',
        'EMS alerted to potential airway emergency.',
        'Supine position increased airway discomfort.',
        'Missed airway emergency risked rapid obstruction.'
      ),
      makeStep(
        'While waiting for EMS, how should you position and monitor the patient?',
        'The patient is conscious but breathing faster than normal.',
        ['Keep them seated upright in fresh air, loosen tight neck clothing, and monitor breathing continuously.', 'Give them thick honey to soothe their hoarse throat.', 'Submerge their entire chest in ice water.'],
        0, 2,
        'Support easy breathing and avoid hypothermia or anything that risks choking.',
        'Upright posture in fresh air reduces work of breathing while you monitor for deterioration.',
        'Swallowing thick liquids is unsafe when the airway may be swelling.',
        'Critical error: Immersing the torso in ice water triggers severe hypothermia and shock in burn patients.',
        'Keep patient upright in fresh air and monitor breathing closely',
        'Breathing monitored in optimal upright position.',
        'Oral intake posed airway hazard.',
        'Severe hypothermia triggered by ice immersion.'
      ),
      makeStep(
        'If the patient also has a deep, pale, painless burn patch larger than their palm on the chest, what do you do?',
        'EMS is 3 minutes away and the patient is beginning to shiver.',
        ['Keep the patient warm with a clean blanket around unburned areas and cover the burn loosely with a clean non-stick sheet.', 'Scrub the charred skin clean with antiseptic alcohol.', 'Apply thick antibiotic ointment over the entire chest.'],
        0, 1,
        'Large or deep burns require emergency hospital care—protect cleanly and prevent heat loss.',
        'Preventing hypothermia and keeping the burn clean and loosely covered protects the patient until EMS arrives.',
        'Heavy ointments must be painfully scrubbed off at the burn center and trap heat.',
        'Critical error: Scrubbing deep burns with alcohol causes severe pain, tissue destruction, and shock.',
        'Protect large burns loosely and prevent hypothermia until EMS takes over',
        'Patient kept warm and protected for EMS transport.',
        'Ointment complicated hospital burn assessment.',
        'Severe pain and tissue damage from alcohol scrubbing.'
      ),
    ],
  },

  /* ===================== CHOKING ===================== */
  {
    id: 'choking-beg-1', topic: 'Choking', difficulty: 'Beginner',
    title: 'Choking · Cafeteria airway obstruction',
    steps: [
      makeStep(
        'A friend at lunch suddenly clutches their throat, cannot speak, and makes no sound when trying to cough. What does this indicate?',
        'They are still standing and conscious, looking panicked.',
        ['Mild choking — encourage them to drink water.', 'Severe airway obstruction — act immediately with back blows and abdominal thrusts.', 'Wait to see if they can clear it on their own in a few minutes.'],
        1, 2,
        'Inability to speak, cough, or breathe means the airway is completely blocked.',
        'Recognizing severe choking immediately enables rapid intervention before loss of consciousness.',
        'Liquids cannot clear a solid airway blockage and worsen choking.',
        'Critical error: Waiting during a silent, complete airway obstruction rapidly leads to hypoxia and collapse.',
        'Recognize severe choking (no speech/cough) and intervene immediately',
        'Severe obstruction recognized promptly.',
        'Attempted water did not clear airway.',
        'Complete airway blockage left untreated.'
      ),
      makeStep(
        'How do you deliver the initial physical intervention to this conscious adult?',
        'You have asked someone nearby to call emergency services if needed.',
        ['Lean them forward and deliver up to 5 firm back blows between the shoulder blades, followed by up to 5 abdominal thrusts if needed.', 'Reach deep into their throat blindly with your fingers.', 'Slap them lightly on the chest while they lean backward.'],
        0, 1,
        'Standard guidelines alternate firm back blows (leaning forward) and abdominal thrusts.',
        'Leaning the person forward lets gravity assist back blows, and alternating with abdominal thrusts generates upward airway pressure.',
        'Leaning backward can cause the object to slip deeper down the airway.',
        'Critical error: A blind finger sweep can push the food deeper and completely lodge it in the trachea.',
        'Alternate 5 firm back blows (leaning forward) and 5 abdominal thrusts',
        'Effective airway-clearing pressure applied.',
        'Backward posture risked deeper impaction.',
        'Blind finger sweep wedged obstruction deeper.'
      ),
      makeStep(
        'The food pops out and the person is coughing and breathing again. What should you recommend?',
        'You delivered abdominal thrusts before the obstruction cleared.',
        ['Have them rest and advise medical evaluation since abdominal thrusts can cause internal injury.', 'Resume eating right away to test their throat.', 'Deliver 5 more abdominal thrusts just in case.'],
        0, 2,
        'Even after successful clearance, abdominal thrusts warrant a medical check.',
        'Advising a medical check ensures any unseen internal bruising or throat irritation is caught early.',
        'Eating immediately can trigger re-choking while the throat is irritated.',
        'Critical error: Continuing abdominal thrusts after the airway is clear risks unnecessary internal organ trauma.',
        'Monitor breathing and advise medical evaluation after abdominal thrusts',
        'Airway clear; patient recovering safely.',
        'Premature eating risked re-irritation.',
        'Unnecessary internal injury from extra thrusts.'
      ),
    ],
  },
  {
    id: 'choking-int-1', topic: 'Choking', difficulty: 'Intermediate',
    title: 'Choking · Mild vs. severe obstruction and collapse',
    steps: [
      makeStep(
        'A colleague is coughing loudly and forcefully after swallowing too fast, and can say "I’m choking." What should you do?',
        'They are still able to pull air in between strong coughs.',
        ['Encourage them to keep coughing forcefully and stay right beside them to monitor.', 'Immediately start vigorous abdominal thrusts.', 'Hit them on the back while they are inhaling.'],
        0, 2,
        'An effective, loud cough is the safest and most powerful way to clear a partial blockage.',
        'Encouraging coughing while staying ready avoids interfering with a partial airway that is clearing naturally.',
        'Abdominal thrusts are reserved for severe obstruction when coughing fails.',
        'Critical error: Striking the back during an active partial cough can dislodge the object into a complete obstruction.',
        'Encourage forceful coughing for mild choking and monitor continuously',
        'Patient encouraged to cough effectively.',
        'Premature intervention disrupted natural cough.',
        'Partial obstruction converted into complete blockage.'
      ),
      makeStep(
        'Suddenly, their cough turns silent and they collapse onto the floor unresponsive. What is your next action?',
        'Bystanders are nearby; you lowered them safely to the floor.',
        ['Call emergency services immediately and begin CPR (30 compressions, checking the mouth only if an object is visibly seen).', 'Continue abdominal thrusts while they are lying unresponsive.', 'Leave them alone to go find water.'],
        0, 2,
        'Once a choking victim becomes unresponsive, the protocol switches immediately to CPR.',
        'Chest compressions generate high airway pressure to dislodge the object while maintaining circulation.',
        'Standard protocol for an unresponsive choking victim is CPR, not standing/seated abdominal thrusts.',
        'Critical error: Leaving an unresponsive non-breathing choking victim guarantees rapid cardiac arrest.',
        'Activate EMS immediately and start CPR for an unresponsive choking victim',
        'EMS activated; chest compressions started.',
        'Protocol not switched to CPR promptly.',
        'Unresponsive victim abandoned without airway or circulation support.'
      ),
      makeStep(
        'During CPR, you open the mouth before rescue breaths and see the piece of food clearly sitting at the front. What do you do?',
        'The object is clearly visible and easy to grasp.',
        ['Carefully remove the clearly visible object, then continue checking breathing / CPR as needed.', 'Sweep blindly deeper even if nothing is visible.', 'Ignore the visible blockage and blow hard over it.'],
        0, 1,
        'Only remove an object you can clearly see; never perform blind sweeps.',
        'Removing a clearly visible obstruction clears the airway safely without pushing it deeper.',
        'Blowing over a visible blockage can drive it back down into the trachea.',
        'Critical error: Blind deep finger sweeps injure the pharynx and can re-lodge debris.',
        'Remove only clearly visible objects—never perform blind finger sweeps',
        'Visible obstruction cleared safely.',
        'Object risked being pushed back down.',
        'Blind sweep caused airway trauma and re-obstruction.'
      ),
    ],
  },
  {
    id: 'choking-adv-1', topic: 'Choking', difficulty: 'Advanced',
    title: 'Choking · Pregnant bystander with severe obstruction',
    steps: [
      makeStep(
        'A visibly pregnant woman at a community dinner is clutching her throat silently and cannot breathe. How must you adapt thrusts?',
        'She is conscious and standing, showing complete airway obstruction.',
        ['Use firm back blows and CHEST thrusts (center of breastbone) instead of abdominal thrusts.', 'Perform hard abdominal thrusts directly over the upper belly.', 'Lay her flat on her back immediately while still conscious.'],
        0, 1,
        'Abdominal thrusts must be avoided in late pregnancy; use chest thrusts instead.',
        'Chest thrusts generate upward airway clearance safely without compressing the pregnant abdomen.',
        'Laying a conscious choking person flat hinders gravity and airway clearance.',
        'Critical error: Abdominal thrusts in late pregnancy risk severe uterine and fetal injury.',
        'Use back blows and chest thrusts (not abdominal thrusts) in late pregnancy',
        'Safe, pregnancy-adapted airway thrusts initiated.',
        'Suboptimal posture delayed clearance.',
        'Dangerous abdominal compression in late pregnancy.'
      ),
      makeStep(
        'Where should your fist be placed for chest thrusts in this situation?',
        'You are standing behind her with arms wrapped under her armpits.',
        ['On the center of the breastbone (sternum), pulling straight backward.', 'Directly on the lower ribs and upper stomach.', 'Around the front of her neck.'],
        0, 2,
        'Target the middle of the sternum, same landmark as chest compressions.',
        'Positioning on the center of the sternum compresses the chest cavity safely to expel the obstruction.',
        'Pressing on the lower ribs risks rib fractures and fails to protect the abdomen.',
        'Critical error: Compressing the neck worsens airway collapse and restricts blood flow to the brain.',
        'Position hands on the center of the sternum and thrust straight back',
        'Correct anatomical landmark used.',
        'Incorrect rib placement reduced force and risked rib injury.',
        'Dangerous neck compression applied.'
      ),
      makeStep(
        'The obstruction clears after 3 chest thrusts and she is breathing again. What should follow?',
        'She feels shaken but can speak in full sentences.',
        ['Help her sit calmly, monitor breathing, and strongly recommend medical assessment for both her and the baby.', 'Tell her everything is completely fine and no doctor is needed.', 'Give her sparkling soda immediately to wash down her throat.'],
        0, 2,
        'Both chest thrusts and a choking episode during pregnancy warrant clinical follow-up.',
        'Post-event medical evaluation ensures no maternal chest injury or fetal stress remains undetected.',
        'Clinical follow-up is always advised after thrusts, especially during pregnancy.',
        'Critical error: Carbonated drinks right after severe airway irritation can trigger choking or aspiration.',
        'Monitor recovery and arrange medical evaluation after chest thrusts',
        'Mother comforted and referred for medical check.',
        'Follow-up evaluation missed.',
        'Immediate beverage risked re-choking.'
      ),
    ],
  },

  /* ===================== FRACTURES ===================== */
  {
    id: 'fractures-beg-1', topic: 'Fractures', difficulty: 'Beginner',
    title: 'Fractures · Fall on an outstretched wrist at the gym',
    steps: [
      makeStep(
        'A student falls on an outstretched arm and has severe pain, swelling, and visible wrist deformity. What is your first step?',
        'The floor around them is safe and they are fully conscious.',
        ['Try to pull and straighten the wrist back into its normal shape.', 'Support and immobilize the arm in the position found and call for medical help.', 'Ask them to rotate the wrist repeatedly to test if it is broken.'],
        1, 0,
        'Never attempt to realign a deformed limb in first aid.',
        'Supporting the limb in the position found minimizes pain and prevents bone ends from damaging vessels or nerves.',
        'Testing range of motion can worsen displacement and pain.',
        'Critical error: Attempting to snap or straighten a fractured bone can sever nerves or blood vessels.',
        'Immobilize the injured limb in the position found without straightening',
        'Limb supported comfortably in place.',
        'Unnecessary movement increased pain.',
        'Forced realignment risked vascular and nerve damage.'
      ),
      makeStep(
        'How can you help reduce swelling while waiting for transport?',
        'The wrist is supported against the student’s chest with a soft jacket.',
        ['Apply a wrapped cold pack gently near the area for up to 20 minutes (cloth barrier on skin).', 'Apply a hot water bottle directly on the swollen wrist.', 'Press ice directly onto bare skin with firm pressure.'],
        0, 1,
        'Protected cold helps limit swelling; heat worsens bleeding and swelling.',
        'A cloth-wrapped cold pack helps ease pain and swelling without causing cold injury.',
        'Bare ice with pressure can cause skin frostbite and extra pain.',
        'Critical error: Applying heat to an acute fracture dramatically increases internal bleeding and swelling.',
        'Use a cloth-wrapped cold pack gently without pressing on the fracture',
        'Swelling and pain moderated safely.',
        'Direct ice caused skin discomfort.',
        'Heat worsened internal bleeding and swelling.'
      ),
      makeStep(
        'Before moving the student to a clinic, what quick check should you perform?',
        'The forearm is supported in a gentle sling.',
        ['Check the fingers for normal warmth, color, and sensation (circulation check).', 'Tighten the sling until the fingers turn pale so nothing moves.', 'Give them a full meal before they leave.'],
        0, 1,
        'Always verify blood flow beyond a splint or sling.',
        'Confirming warm, pink fingers with normal feeling ensures circulation is not blocked.',
        'Avoid food or drink in case surgery under anesthesia is needed.',
        'Critical error: Tightening a sling until fingers turn pale cuts off arterial blood supply to the hand.',
        'Check distal warmth, color, and sensation and avoid food/drink before evaluation',
        'Circulation confirmed intact; ready for medical care.',
        'Oral intake could delay potential surgical care.',
        'Distal circulation cut off by overly tight wrap.'
      ),
    ],
  },
  {
    id: 'fractures-int-1', topic: 'Fractures', difficulty: 'Intermediate',
    title: 'Fractures · Open shin fracture on the football field',
    steps: [
      makeStep(
        'A player suffers a lower-leg fracture where bone is visible through broken skin with moderate bleeding. What do you do?',
        'The field is clear; EMS has been called.',
        ['Push the exposed bone back under the skin first.', 'Cover the wound gently with a sterile moist/clean dressing and control bleeding around the bone without pushing on it.', 'Wash the open bone vigorously with tap water and soap.'],
        1, 0,
        'An open fracture carries high infection and vessel-damage risk—never push bone back in.',
        'Gently covering the open wound and applying pressure around (not over) the exposed bone protects tissue until EMS arrives.',
        'Scrubbing an open fracture drives contaminants deeper into bone tissue.',
        'Critical error: Pushing exposed bone back into the limb drags contamination deep into bone marrow and tears blood vessels.',
        'Cover open fracture cleanly and control bleeding around exposed bone',
        'Open wound protected cleanly; bleeding controlled.',
        'Vigorous washing risked deeper contamination.',
        'Exposed bone forced back in; severe infection and vessel risk.'
      ),
      makeStep(
        'How should you stabilize the fractured lower leg while awaiting paramedics?',
        'The player is lying on the grass and EMS is 7 minutes away.',
        ['Pad around the leg in the position found using rolled jackets/blankets so it cannot roll.', 'Lift the broken leg high in the air by the ankle.', 'Ask teammates to carry the player off the field by arms and legs.'],
        0, 2,
        'When EMS is coming soon, support in place rather than moving the patient.',
        'Padding both sides of the leg keeps it still without jarring the fracture site.',
        'Lifting by the ankle pulls directly across the broken tibia/fibula.',
        'Critical error: Carrying a player with an unstabilized open leg fracture causes severe pain, bleeding, and shock.',
        'Pad and support the leg in place until EMS arrives',
        'Leg immobilized comfortably on the ground.',
        'Lifting caused severe displacement pain.',
        'Uncontrolled movement triggered severe bleeding and shock.'
      ),
      makeStep(
        'The player begins shivering and feeling faint. How do you manage shock?',
        'The leg is padded and bleeding is controlled.',
        ['Keep them lying still, cover their body with a jacket/blanket to preserve warmth, and reassure them without giving food or drink.', 'Give them sugary juice to stop the shivering.', 'Stand them up slowly so they feel better.'],
        0, 2,
        'Open fractures typically require surgery; keep patient warm, flat, and NPO (nothing by mouth).',
        'Preserving body warmth and monitoring responsiveness manages shock safely before hospital surgery.',
        'Oral fluids should be avoided before likely surgical repair of an open fracture.',
        'Critical error: Standing a patient with an open leg fracture causes collapse, severe hemorrhage, and worsening injury.',
        'Keep warm, monitor for shock, and avoid food/drink before EMS transport',
        'Shock managed cleanly until paramedics took over.',
        'Oral intake risked surgical delay.',
        'Patient collapsed with worsened fracture trauma.'
      ),
    ],
  },
  {
    id: 'fractures-adv-1', topic: 'Fractures', difficulty: 'Advanced',
    title: 'Fractures · Suspected spinal injury after a staircase fall',
    steps: [
      makeStep(
        'A student tumbles down a flight of stairs and reports severe neck pain and tingling in their fingers. What is your first action?',
        'The stairwell is safe and there is no fire or immediate danger.',
        ['Help them sit up right away to check if they can walk.', 'Keep them completely still in the position found, manually steady the head/neck, and call EMS immediately.', 'Roll them onto their stomach so they are more comfortable.'],
        1, 0,
        'Neck pain plus tingling indicates a potential spinal cord injury.',
        'Preventing any neck or spinal movement while activating EMS protects the spinal cord from permanent damage.',
        'Rolling a conscious spinal-injury patient without immediate airway danger risks worsening cord injury.',
        'Critical error: Sitting up or walking a person with suspected cervical spine injury can cause permanent paralysis.',
        'Keep head, neck, and spine completely still and call EMS immediately',
        'Cervical spine steadied; EMS on the way.',
        'Unnecessary movement risked spinal cord harm.',
        'Spinal movement risked catastrophic cord injury.'
      ),
      makeStep(
        'While keeping the head steady, the student asks to look around at bystanders. What should you advise?',
        'You are kneeling gently behind their head keeping it aligned with their body.',
        ['Reassure them calmly, ask them to answer questions verbally without nodding or shaking their head, and keep bystanders from crowding.', 'Let them turn their head side to side to test neck stiffness.', 'Remove their heavy backpack by pulling their shoulders forward.'],
        0, 2,
        'Even small nods or shoulder pulls can shift an unstable vertebra.',
        'Verbal-only responses and calm reassurance prevent accidental neck movement while awaiting spinal immobilization.',
        'Testing neck rotation in a trauma victim risks spinal cord compression.',
        'Critical error: Pulling the shoulders forward to remove a backpack flexes an injured spine.',
        'Instruct verbal-only answers and prevent any head or torso movement',
        'Patient remained calm and fully aligned.',
        'Neck movement risked further vertebral shift.',
        'Torso flexion risked spinal cord damage.'
      ),
      makeStep(
        'Before EMS arrives, the student starts vomiting while lying on their back. What is the safest priority?',
        'Airway patency is immediately threatened by vomit.',
        ['Keep them flat on their back so the neck never moves, even if they choke on vomit.', 'With helpers, carefully log-roll the body as one unit keeping head/neck/back aligned so the airway drains.', 'Tilt their chin tightly down onto their chest.'],
        1, 0,
        'An open airway always takes priority—use a careful aligned log-roll if vomiting occurs.',
        'A coordinated log-roll clears the airway while keeping spinal alignment as straight as possible.',
        'Flexing the chin onto the chest both narrows the airway and flexes the cervical spine.',
        'Critical error: Leaving a vomiting patient flat on their back causes fatal airway aspiration.',
        'Protect the airway using a coordinated, aligned log-roll if vomiting occurs',
        'Airway cleared while preserving spinal alignment.',
        'Neck flexion worsened both airway and alignment.',
        'Fatal aspiration risk from blocked airway.'
      ),
    ],
  },
];

/* Pre-approved cached fallback scenarios per topic (NFR-AI-04 / TC-05). */
const FALLBACK_SCENARIOS = Object.fromEntries(
  TOPICS.map((topic) => {
    const base = SCENARIO_BANK.find((s) => s.topic === topic && s.difficulty === 'Beginner') || SCENARIO_BANK[0];
    return [
      topic,
      {
        ...clone(base),
        id: `${topic.toLowerCase()}-fallback-cached`,
        title: `${topic} · Pre-approved cached fallback scenario`,
        fallback: true,
        fallbackReason: 'AI generation exceeded the 3 s limit (NFR-AI-04). Serving pre-approved cached scenario.',
      },
    ];
  }),
);

/* Stateless per-learner difficulty lookup (NFR-AI-07 / NFR-AI-08). */
const adaptDifficulty = (p) => {
  if (p && DIFFICULTY_TIERS.includes(p.difficultyTier)) return p.difficultyTier;
  return 'Beginner';
};

/* Anonymized AI session logging (NFR-AI-07 zero PII, NFR-AI-09 6-month version log concept). */
const logAiSession = (entry) => {
  const logs = load('aidquest-ai-logs-v1', []);
  logs.unshift({
    modelVersion: AI_ENGINE_META.modelVersion,
    at: new Date().toISOString(),
    ...entry,
  });
  save('aidquest-ai-logs-v1', logs.slice(0, 100));
};

/* UC-20: Generate Scenario (zero PII passed — only topic, difficulty, level).
   Supports simulateFallback option to demonstrate NFR-AI-04 / TC-05 cleanly. */
const generateScenario = (topic, p, previous, opts = {}) => {
  const difficulty = adaptDifficulty(p);
  const level = getLevel(p?.xp || 0);

  if (opts.simulateFallback) {
    const fb = clone(FALLBACK_SCENARIOS[topic] || FALLBACK_SCENARIOS.CPR);
    logAiSession({ event: 'generate_fallback', topic, difficulty, level, scenarioId: fb.id, fallback: true });
    return fb;
  }

  const candidates = SCENARIO_BANK.filter((s) => s.topic === topic);
  const preferred = candidates.filter((s) => s.difficulty === difficulty && s.id !== previous);
  const sameTier = candidates.filter((s) => s.difficulty === difficulty);
  const pool = preferred.length ? preferred : sameTier.length ? sameTier : candidates.filter((s) => s.id !== previous);
  const available = pool.length ? pool : candidates;
  if (!available.length) return null;

  const picked = clone(available[Math.floor(Math.random() * available.length)]);
  picked.fallback = false;
  picked.fallbackReason = '';
  logAiSession({ event: 'generate', topic, difficulty: picked.difficulty, level, scenarioId: picked.id, fallback: false });
  return picked;
};

/* UC-21: Evaluate & Score Action (deterministic rubric; criticalError triggers Evaluating -> Failed with 0 XP). */
const evaluateAnswer = (step, choice, hint) => {
  const correct = choice === step.answer;
  const criticalError = typeof step.criticalIndex === 'number' && choice === step.criticalIndex;
  if (correct) {
    return {
      correct: true,
      criticalError: false,
      xp: hint ? GAME_RULES.hinted : GAME_RULES.correct,
      feedback: step.right,
      patientStatus: step.patientOk || 'Patient condition stabilized.',
    };
  }
  if (criticalError) {
    return {
      correct: false,
      criticalError: true,
      xp: 0,
      feedback: step.criticalFeedback || step.wrong,
      patientStatus: step.patientCritical || 'Critical medical error — scenario failed (0 XP).',
    };
  }
  return {
    correct: false,
    criticalError: false,
    xp: 0,
    feedback: step.wrong,
    patientStatus: step.patientWarn || 'Response suboptimal; patient condition worsened slightly.',
  };
};

const runKey = () => `aidquest-run-v2-${state.user.id}`;
const getRun = () => load(runKey(), null);
const saveRun = (r) => save(runKey(), r);

const startRun = (topic, opts = {}) => {
  const scenario = generateScenario(topic, myProgress(), getRun()?.scenario?.id, opts);
  if (!scenario) return null;
  const limit = opts.timeLimitSec || AI_ENGINE_META.stepTimeLimitSec;
  const r = {
    id: newId(),
    scenario,
    state: SCENARIO_STATES.AWAITING_ACTION,
    step: 0,
    answers: [],
    hint: false,
    selected: null,
    confirmed: false,
    failed: false,
    failReason: '',
    fallback: Boolean(scenario.fallback),
    fallbackReason: scenario.fallbackReason || '',
    timeLimitSec: limit,
    timeRemaining: limit,
    patientStatus: 'Initial emergency assessment underway.',
  };
  saveRun(r);
  return r;
};

const pauseRun = () => {
  const r = getRun();
  if (!r || r.result) return null;
  if (r.state === SCENARIO_STATES.AWAITING_ACTION || r.state === SCENARIO_STATES.EVALUATING) {
    r.state = SCENARIO_STATES.PAUSED;
    saveRun(r);
  }
  return r;
};

const resumeRun = () => {
  const r = getRun();
  if (!r || r.result) return null;
  if (r.state === SCENARIO_STATES.PAUSED) {
    r.state = r.confirmed ? SCENARIO_STATES.EVALUATING : SCENARIO_STATES.AWAITING_ACTION;
    saveRun(r);
  }
  return r;
};

const abandonRun = () => {
  const r = getRun();
  if (!r || r.result) return null;
  r.state = SCENARIO_STATES.ABANDONED;
  saveRun(null);
  logAiSession({ event: 'abandoned', topic: r.scenario.topic, scenarioId: r.scenario.id });
  return r;
};
