# To check by hand

Key for hand-check.json: "<line>|<correction>".

## 1439 (B1, perfekt-error) — judged: found

- Learner: Wir können zusammen ein ausflug machen an Silvester habe ich viel spaß mit meiner familie gemacht Am Abend wir haben - zusammen gegessen und wir auch uns das Feuerwerk angesehen haben.
- Gold: Wir können zusammen einen Ausflug machen . An Silvester habe ich viel Spaß mit meiner Familie gemacht . Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen .
- Gold Perfekt: habe gemacht haben gegessen haben angesehen
- Edits: R:OTHER: ein -> einen; R:WO: wir haben -> haben wir; M:AUX: ∅ -> haben; R:WO: auch uns -> uns auch; U:AUX: haben -> ∅
- Model (run 1): incorrect · Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen.
- Explanation: Ausflug is masculine and the object of machen, so it needs the accusative 'einen Ausflug', and with a person as subject we say 'Spaß haben' (Perfekt: 'Spaß gehabt'), not 'Spaß machen'. In a main clause the conjugated verb must be in position 2, so it is 'Am Abend haben wir', and after 'und' the sentence is still a main clause: 'und wir haben uns auch das Feuerwerk angesehen'. Also, separate your ideas into sentences with full stops.
- Key: `1439|Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen.`

## 1732 (B1, perfekt-error) — judged: missed

- Learner: Diese Sommer haben wir frei für deine besucht.
- Gold: Diesen Sommer haben wir frei für deinen Besuch .
- Gold Perfekt: (none) · note: the gold replaces the learner's Perfekt with a noun ("für deinen Besuch"), so detection is judged by hand
- Edits: R:DET:FORM: Diese -> Diesen; R:MORPH: deine -> deinen; R:OTHER: besucht -> Besuch
- Model (run 1): incorrect · Diesen Sommer haben wir frei gehabt und dich besucht.
- Explanation: The Perfekt 'haben ... besucht' is right, because besuchen has a direct object and takes haben. Time phrases without a preposition use the accusative, and Sommer is masculine, so it is 'diesen Sommer'. Besuchen takes a direct accusative object without 'für', so say 'dich' (you) or 'deine Familie'. 'Frei' needs a verb such as 'frei gehabt'.
- Key: `1732|Diesen Sommer haben wir frei gehabt und dich besucht.`

## 2048 (B1, no-error) — judged: real-error

- Learner: Wir haben viel Feuerwerk angesehen, viel getrunken, viel getanzt, Silvester war sehr lustig.
- Gold: Wir haben viel Feuerwerk angesehen , viel getrunken , viel getanzt , Silvester war sehr lustig .
- Gold Perfekt: haben angesehen getrunken getanzt
- Edits: 
- Model (run 1): incorrect · Wir haben uns viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.
- Explanation: Good use of the Perfekt with haben: getrunken and getanzt are correct. When ansehen means 'to watch', it needs a reflexive pronoun (sich etwas ansehen), so it should be 'wir haben uns ... angesehen'. In a list, put 'und' before the last item, and start 'Silvester war sehr lustig' as a new sentence because it is a new idea.
- Key: `2048|Wir haben uns viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 1): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner für eine Stelle in Deutschland beworben.
- Explanation: Bewerben is irregular, so the participle is beworben, and it is reflexive with bei: sich bei ... bewerben (mich). Letzten Monat ends in -en because a time phrase without a preposition is in the accusative, and Monat is masculine; Agentur is feminine, so with bei (dative) it is der Agentur. Also check the spelling: Herren, letzten, Au-pair-Agentur.
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner für eine Stelle in Deutschland beworben.`

## 2182 (B1, perfekt-error) — judged: found

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 1): incorrect · Ich habe Hilfe vom Service gehabt.
- Explanation: The Perfekt needs a form of haben in second position, and here it is missing, so add habe after ich. After für you would need the accusative mich, but this sentence needs ich as the subject, so für does not fit. Von + dem becomes vom. (I guessed your meaning, so please check it.)
- Key: `2182|Ich habe Hilfe vom Service gehabt.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 1): incorrect · Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, weil mich diese Bewerbung viel gekostet hat.
- Explanation: Bitten takes the accusative, so it is 'Sie bitten', not 'Ihnen bitten'. In the dass-part, the Perfekt needs the auxiliary 'hat' at the end, and the application is the thing that cost money, so it is the subject: 'diese Bewerbung hat mich viel gekostet'. After 'möchte' the second verb stays in the infinitive at the end ('zurückbekommen'), and 'die Zahlung 500 €' is not correct German.
- Key: `2185|Ich möchte Sie bitten, mir die 500 € zurückzuzahlen, weil mich diese Bewerbung viel gekostet hat.`

## 2210 (B1, no-error) — judged: false-alarm

- Learner: Später sind wir ins Kino gegangen, dann nach hause zurück, Dann haben wir noch einmal zusammen gekocht.
- Gold: Später sind wir ins Kino gegangen , dann nach Hause zurück . Dann haben wir noch einmal zusammen gekocht .
- Gold Perfekt: sind gegangen haben gekocht
- Edits: 
- Model (run 1): incorrect · Später sind wir ins Kino gegangen und dann nach Hause zurückgegangen. Dann haben wir noch einmal zusammen gekocht.
- Explanation: The first and last parts are correct Perfekt: 'sind ... gegangen' and 'haben ... gekocht'. The middle part 'dann nach Hause zurück' has no verb: the participle 'zurückgegangen' is missing. Also, put a full stop before the new sentence starting with 'Dann'.
- Key: `2210|Später sind wir ins Kino gegangen und dann nach Hause zurückgegangen. Dann haben wir noch einmal zusammen gekocht.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 1): incorrect · Wie viel hat das Baby bei der Geburt gewogen?
- Explanation: This sentence is not correct German. It has no subject, so we don't know who was born, and you cannot use 'geboren' to ask about weight. To ask about weight, use 'wiegen'. It takes 'haben' because it is not a movement or a change of state, and the participle is 'gewogen'.
- Key: `2323|Wie viel hat das Baby bei der Geburt gewogen?`
