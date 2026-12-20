# To check by hand

Key for hand-check.json: "<line>|<correction>".

## 1411 (A2, other-errors) — judged: ok

- Learner: Julia, Ich habe einen Wochenendausflug für Sommer Olimpic nach London gekauft Leider, Ich Kann nicht fahren, weil ich in die Kirche arbeiten muss und kein Zeit habe.
- Gold: Julia , ich habe einen Wochenendausflug zur Sommerolympiade nach London gekauft . Leider kann ich nicht fahren , weil ich in der Kirche arbeiten muss und keine Zeit habe .
- Gold Perfekt: habe gekauft
- Edits: R:ADP: für -> zur; R:NOUN: Sommer -> Sommerolympiade; U:PNOUN: Olimpic -> ∅; R:WO: Ich Kann -> kann ich; R:DET:FORM: die -> der; R:DET:FORM: kein -> keine
- Model (run 3): incorrect · Julia, ich habe einen Wochenendausflug für die Sommerolympiade nach London gebucht. Leider kann ich nicht fahren, weil ich in der Kirche arbeiten muss und keine Zeit habe.
- Explanation: The verb 'gekauft' means bought, but you should use 'gebucht' (booked) for a trip. 'Kein Zeit' should be 'keine Zeit' (feminine). 'In die Kirche' needs dative because it's a location, not a direction: 'in der Kirche'.
- Key: `1411|Julia, ich habe einen Wochenendausflug für die Sommerolympiade nach London gebucht. Leider kann ich nicht fahren, weil ich in der Kirche arbeiten muss und keine Zeit habe.`

## 1519 (B1, other-errors) — judged: ok

- Learner: Für meine Geburstag habe ich mit allen Gäste gesprochen und ich habe gesagt, dass ich einen Hund als Geschenk wünsche.
- Gold: Für meinen Geburstag habe ich mit allen Gästen gesprochen und ich habe gesagt , dass ich mir einen Hund als Geschenk wünsche .
- Gold Perfekt: habe gesprochen habe gesagt
- Edits: R:DET:FORM: meine -> meinen; R:NOUN:FORM: Gäste -> Gästen; M:PRON: ∅ -> mir
- Model (run 1): incorrect · Zu meinem Geburtstag habe ich mit allen Gästen gesprochen und gesagt, dass ich mir einen Hund als Geschenk wünsche.
- Explanation: The prepositional phrase is not quite idiomatic: use "zu meinem Geburtstag". After "mit", the plural noun must be dative, so "Gästen" not "Gäste".
- Key: `1519|Zu meinem Geburtstag habe ich mit allen Gästen gesprochen und gesagt, dass ich mir einen Hund als Geschenk wünsche.`

## 1732 (B1, perfekt-error) — judged: found

- Learner: Diese Sommer haben wir frei für deine besucht.
- Gold: Diesen Sommer haben wir frei für deinen Besuch .
- Gold Perfekt: (none) · note: the gold replaces the learner's Perfekt with a noun ("für deinen Besuch"), so detection is judged by hand
- Edits: R:DET:FORM: Diese -> Diesen; R:MORPH: deine -> deinen; R:OTHER: besucht -> Besuch
- Model (run 1): incorrect · Diesen Sommer haben wir Zeit, dich zu besuchen.
- Explanation: The word order is confused: 'für deine besucht' is not correct German. It seems you want to say 'we have time to visit you', but the sentence is incomplete and grammatically wrong.
- Key: `1732|Diesen Sommer haben wir Zeit, dich zu besuchen.`

## 2107 (A2, perfekt-error) — judged: missed

- Learner: Im Sommer besuchte ich meine Tante in Frankreich und ich worde viele dinge bracten mit.
- Gold: Im Sommer besuchte ich meine Tante in Frankreich und ich habe viele Dinge mitgebracht .
- Gold Perfekt: habe mitgebracht
- Edits: R:AUX: worde -> habe; R:OTHER: bracten mit -> mitgebracht
- Model (run 1): incorrect · Im Sommer besuchte ich meine Tante in Frankreich und brachte viele Dinge mit.
- Explanation: The word 'worde' is not correct German, and 'bracten' is a wrong past tense form of 'bringen' (correct: 'brachte'). Also, 'dinge' needs a capital D because nouns are capitalized in German. The sentence needs a conjunction and the main verb 'brachte' with 'mit' at the end.
- Key: `2107|Im Sommer besuchte ich meine Tante in Frankreich und brachte viele Dinge mit.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 2): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner in Deutschland beworben.
- Explanation: There are several mistakes. 'Harren' must be 'Herren', and the time expression is 'letzten Monat'. The verb 'bewerben' is reflexive, so you need 'mich', and its participle is 'beworben'. Use 'bei' with the dative for the company, and 'in Deutschland' to say where the agency is located.
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner in Deutschland beworben.`

## 2182 (B1, perfekt-error) — judged: found

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 1): incorrect · Ich habe Service gehabt.
- Explanation: The sentence is incomplete and has wrong pronoun case. 'für ich' should be 'für mich', but even then it is awkward. The verb 'gehabt' is a participle and needs an auxiliary like 'habe'. The preposition 'von' is not needed. A natural reformulation is: 'Ich habe Service gehabt.'
- Key: `2182|Ich habe Service gehabt.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 1): incorrect · Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, die mich diese Bewerbung gekostet hat.
- Explanation: The sentence is not correct German. The structure is confused: bitten takes an accusative object (Sie), and the idea of a refund should be expressed with zurückzahlen. The relative clause about the cost needs a subject and a conjugated verb (gekostet hat), not a participle alone.
- Key: `2185|Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, die mich diese Bewerbung gekostet hat.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 1): incorrect · Wie viel hat das Baby bei der Geburt gewogen?
- Explanation: The sentence is not meaningful because kilograms cannot be born; a baby or person is born. To ask about birth weight, use the verb wiegen with a subject like das Baby.
- Key: `2323|Wie viel hat das Baby bei der Geburt gewogen?`

## 1411 (A2, other-errors) — judged: ok

- Learner: Julia, Ich habe einen Wochenendausflug für Sommer Olimpic nach London gekauft Leider, Ich Kann nicht fahren, weil ich in die Kirche arbeiten muss und kein Zeit habe.
- Gold: Julia , ich habe einen Wochenendausflug zur Sommerolympiade nach London gekauft . Leider kann ich nicht fahren , weil ich in der Kirche arbeiten muss und keine Zeit habe .
- Gold Perfekt: habe gekauft
- Edits: R:ADP: für -> zur; R:NOUN: Sommer -> Sommerolympiade; U:PNOUN: Olimpic -> ∅; R:WO: Ich Kann -> kann ich; R:DET:FORM: die -> der; R:DET:FORM: kein -> keine
- Model (run 2): incorrect · Julia, ich habe einen Wochenendausflug nach London für die Olympischen Sommerspiele gebucht. Leider kann ich nicht fahren, weil ich in der Kirche arbeiten muss und keine Zeit habe.
- Explanation: The phrase "für Sommer Olimpic" is not natural German; it should be "für die Olympischen Sommerspiele". With the preposition "in" for a place, use the dative "in der Kirche", not "in die Kirche". "Zeit" is feminine, so it needs "keine Zeit".
- Key: `1411|Julia, ich habe einen Wochenendausflug nach London für die Olympischen Sommerspiele gebucht. Leider kann ich nicht fahren, weil ich in der Kirche arbeiten muss und keine Zeit habe.`

## 1732 (B1, perfekt-error) — judged: found

- Learner: Diese Sommer haben wir frei für deine besucht.
- Gold: Diesen Sommer haben wir frei für deinen Besuch .
- Gold Perfekt: (none) · note: the gold replaces the learner's Perfekt with a noun ("für deinen Besuch"), so detection is judged by hand
- Edits: R:DET:FORM: Diese -> Diesen; R:MORPH: deine -> deinen; R:OTHER: besucht -> Besuch
- Model (run 2): incorrect · Diesen Sommer haben wir frei für deinen Besuch.
- Explanation: The time expression needs accusative case: "diesen Sommer" not "diese Sommer". Also, "für deine besucht" is not valid German: you probably mean "für deinen Besuch" (for your visit).
- Key: `1732|Diesen Sommer haben wir frei für deinen Besuch.`

## 2048 (B1, no-error) — judged: false-alarm

- Learner: Wir haben viel Feuerwerk angesehen, viel getrunken, viel getanzt, Silvester war sehr lustig.
- Gold: Wir haben viel Feuerwerk angesehen , viel getrunken , viel getanzt , Silvester war sehr lustig .
- Gold Perfekt: haben angesehen getrunken getanzt
- Edits: 
- Model (run 2): incorrect · Wir haben viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.
- Explanation: The list of participles needs 'und' before the last item. 'Silvester' also starts a new main clause, so it should be a new sentence.
- Key: `2048|Wir haben viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.`

## 2182 (B1, perfekt-error) — judged: found

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 2): incorrect · Ich habe den Service gehabt.
- Explanation: The sentence is not correct German. The word order is wrong, and the auxiliary 'habe' is missing for the Perfekt with 'gehabt'. The corrected sentence places the subject 'ich' first, then the conjugated auxiliary 'habe', then the object, and finally the participle 'gehabt'. The prepositions 'für' and 'von' are unnecessary here.
- Key: `2182|Ich habe den Service gehabt.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 2): incorrect · Ich möchte Sie bitten, dass ich für diese Bewerbung viel bezahlt habe, und ich möchte die Zahlung von 500 Euro zurückhaben.
- Explanation: The sentence has several mistakes. 'Ich möchte Ihnen bitten' should be 'Ich möchte Sie bitten' because 'bitten' takes the accusative case. The phrase 'dass ich ... gekostet' is wrong because 'kosten' means 'to cost' and the subject is the thing that costs, not the person paying; use 'bezahlen' instead. Finally, 'zurück habe' should be 'zurückhaben' as a separable verb, and the clause should be 'ich möchte ... zurückhaben'.
- Key: `2185|Ich möchte Sie bitten, dass ich für diese Bewerbung viel bezahlt habe, und ich möchte die Zahlung von 500 Euro zurückhaben.`

## 2210 (B1, no-error) — judged: false-alarm

- Learner: Später sind wir ins Kino gegangen, dann nach hause zurück, Dann haben wir noch einmal zusammen gekocht.
- Gold: Später sind wir ins Kino gegangen , dann nach Hause zurück . Dann haben wir noch einmal zusammen gekocht .
- Gold Perfekt: sind gegangen haben gekocht
- Edits: 
- Model (run 2): incorrect · Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgegangen, dann haben wir noch einmal zusammen gekocht.
- Explanation: The second part after the comma is not a complete clause because it has no verb. You need a past participle like 'zurückgegangen' or 'zurückgekehrt'. The rest of the sentence is correct.
- Key: `2210|Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgegangen, dann haben wir noch einmal zusammen gekocht.`

## 2323 (A2, other-errors) — judged: false-alarm

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 2): incorrect · Wie viele Kinder sind geboren?
- Explanation: The sentence is not clear and not correct German: 'kg' (kilograms) cannot be born, and 'wie viele' needs a countable noun like 'Kinder' or 'Babys'. Also, with a plural subject the auxiliary must be 'sind', not 'ist'.
- Key: `2323|Wie viele Kinder sind geboren?`

## 1322 (A2, no-error) — judged: punctuation

- Learner: Mein Freund Jens ich hab´s gehört du bist Vater geworden.
- Gold: Mein Freund Jens , ich hab´s gehört , du bist Vater geworden .
- Gold Perfekt: gehört bist geworden · note: the only edit joins the apostrophe in "hab ´s", which the app's spacing already does ("hab´s")
- Edits: R:ORTH: hab ´s -> hab´s
- Model (run 3): incorrect · Mein Freund Jens, ich hab's gehört: du bist Vater geworden.
- Explanation: This sentence runs together clauses without punctuation. The address 'Mein Freund Jens' needs a comma after it, and the two main clauses need a colon or comma between them.
- Key: `1322|Mein Freund Jens, ich hab's gehört: du bist Vater geworden.`

## 1439 (B1, perfekt-error) — judged: found

- Learner: Wir können zusammen ein ausflug machen an Silvester habe ich viel spaß mit meiner familie gemacht Am Abend wir haben - zusammen gegessen und wir auch uns das Feuerwerk angesehen haben.
- Gold: Wir können zusammen einen Ausflug machen . An Silvester habe ich viel Spaß mit meiner Familie gemacht . Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen .
- Gold Perfekt: habe gemacht haben gegessen haben angesehen
- Edits: R:OTHER: ein -> einen; R:WO: wir haben -> haben wir; M:AUX: ∅ -> haben; R:WO: auch uns -> uns auch; U:AUX: haben -> ∅
- Model (run 3): incorrect · Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und uns auch das Feuerwerk angesehen.
- Explanation: There are several mistakes: Ausflug, Silvester, Spaß and Familie are nouns and must be capitalized. The word order after time expressions like Am Abend is wrong: the verb haben must come before wir. The phrase uns das Feuerwerk angesehen haben has the auxiliary in the wrong position; it should be haben angesehen. The verb Spaß machen is not used with haben, but with haben gehabt or simply hatte.
- Key: `1439|Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und uns auch das Feuerwerk angesehen.`

## 1732 (B1, perfekt-error) — judged: found

- Learner: Diese Sommer haben wir frei für deine besucht.
- Gold: Diesen Sommer haben wir frei für deinen Besuch .
- Gold Perfekt: (none) · note: the gold replaces the learner's Perfekt with a noun ("für deinen Besuch"), so detection is judged by hand
- Edits: R:DET:FORM: Diese -> Diesen; R:MORPH: deine -> deinen; R:OTHER: besucht -> Besuch
- Model (run 3): incorrect · Diesen Sommer haben wir frei, um dich zu besuchen.
- Explanation: The sentence is not correct German. 'Diese Sommer' is wrong: 'diesen Sommer' (accusative) is used for a specific summer. Then 'für deine besucht' is unclear and ungrammatical; the verb 'besuchen' needs a proper construction like 'um dich zu besuchen'.
- Key: `1732|Diesen Sommer haben wir frei, um dich zu besuchen.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 3): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner beworben.
- Explanation: The answer has several mistakes: 'Harren' should be 'Herren', 'letze' should be 'letzten' (accusative masculine), 'bewerbt' is not the correct participle of 'bewerben' (it is 'beworben'), the verb needs a reflexive pronoun 'mich', and the preposition should be 'bei' (applying to a company), not 'nach'. Also 'Au-pair Agentur' is better written as 'Au-pair-Agentur'.
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner beworben.`

## 2182 (B1, perfekt-error) — judged: found

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 3): incorrect · Ich habe für mich etwas vom Service gehabt.
- Explanation: The sentence is incomplete and has several errors: 'für ich' must be 'für mich' because 'für' takes the accusative case; 'von service' should be 'vom Service' because 'von' takes the dative and the article 'dem' is contracted. The auxiliary verb and subject are missing, so the word order is not a correct main clause.
- Key: `2182|Ich habe für mich etwas vom Service gehabt.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 3): incorrect · Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, da mich diese Bewerbung viel gekostet hat.
- Explanation: The sentence has several grammar mistakes. "Ihnen bitten" should be "Sie bitten" because the person being asked is the direct object, not dative. The clause "dass ich für diese Bewerbung viel gekostet" is incomplete and uses the wrong subject: the thing that costs is the application, not 'ich', so it should be "dass mich diese Bewerbung viel gekostet hat" or "dass ich viel bezahlt habe". After "möchte", you need an infinitive like "zurückzuzahlen", not a conjugated verb like "habe".
- Key: `2185|Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, da mich diese Bewerbung viel gekostet hat.`

## 2209 (B1, perfekt-error) — judged: missed

- Learner: Die Silvesternacht habe ich gekocht für meine Familie.
- Gold: Die Silvesternacht habe ich für meine Familie gekocht .
- Gold Perfekt: habe gekocht
- Edits: U:VERB: gekocht -> ∅; M:VERB: ∅ -> gekocht
- Model (run 3): correct · Die Silvesternacht habe ich für meine Familie gekocht.
- Explanation: Your sentence is correct. The auxiliary 'habe' is used with 'kochen', and the past participle 'gekocht' is correct. The word order is acceptable, but more typical would be to place the participle at the end.
- Key: `2209|Die Silvesternacht habe ich für meine Familie gekocht.`

## 2210 (B1, no-error) — judged: false-alarm

- Learner: Später sind wir ins Kino gegangen, dann nach hause zurück, Dann haben wir noch einmal zusammen gekocht.
- Gold: Später sind wir ins Kino gegangen , dann nach Hause zurück . Dann haben wir noch einmal zusammen gekocht .
- Gold Perfekt: sind gegangen haben gekocht
- Edits: 
- Model (run 3): incorrect · Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgekehrt, dann haben wir noch einmal zusammen gekocht.
- Explanation: The part 'dann nach Hause zurück' has no verb, so it is incomplete. Add a verb like 'sind ... zurückgekehrt' to make a full clause.
- Key: `2210|Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgekehrt, dann haben wir noch einmal zusammen gekocht.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 3): incorrect · Wie viel wiegt das Baby bei der Geburt?
- Explanation: The sentence is not correct German. 'Geboren' needs a person or animal as the subject, not a unit like 'kg'. To ask about weight, use 'wiegen' or ask 'Wie viel wiegt ...?'.
- Key: `2323|Wie viel wiegt das Baby bei der Geburt?`
