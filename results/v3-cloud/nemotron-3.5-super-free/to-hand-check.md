# To check by hand

Key for hand-check.json: "<line>|<correction>".

## 1322 (A2, no-error) — judged: punctuation

- Learner: Mein Freund Jens ich hab´s gehört du bist Vater geworden.
- Gold: Mein Freund Jens , ich hab´s gehört , du bist Vater geworden .
- Gold Perfekt: gehört bist geworden · note: the only edit joins the apostrophe in "hab ´s", which the app's spacing already does ("hab´s")
- Edits: R:ORTH: hab ´s -> hab´s
- Model (run 1): incorrect · Mein Freund Jens, ich hab's gehört, du bist Vater geworden.
- Explanation: The sentence runs several parts together without commas. In German, you need a comma after the address “Mein Freund Jens” and between the two clauses. Without punctuation, it is not a correct German sentence.
- Key: `1322|Mein Freund Jens, ich hab's gehört, du bist Vater geworden.`

## 1394 (B1, perfekt-error) — judged: found

- Learner: Deswegen hat sie einen zum Geburtstag gekrigt.
- Gold: Deswegen hat sie einen zum Geburtstag gekriegt .
- Gold Perfekt: hat gekriegt
- Edits: R:SPELL: gekrigt -> gekriegt
- Model (run 1): incorrect · Deswegen hat sie einen zum Geburtstag bekommen.
- Explanation: The verb is wrong. The correct German verb for "to get" is "bekommen", not "gekrigt".
- Key: `1394|Deswegen hat sie einen zum Geburtstag bekommen.`

## 1439 (B1, perfekt-error) — judged: found

- Learner: Wir können zusammen ein ausflug machen an Silvester habe ich viel spaß mit meiner familie gemacht Am Abend wir haben - zusammen gegessen und wir auch uns das Feuerwerk angesehen haben.
- Gold: Wir können zusammen einen Ausflug machen . An Silvester habe ich viel Spaß mit meiner Familie gemacht . Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen .
- Gold Perfekt: habe gemacht haben gegessen haben angesehen
- Edits: R:OTHER: ein -> einen; R:WO: wir haben -> haben wir; M:AUX: ∅ -> haben; R:WO: auch uns -> uns auch; U:AUX: haben -> ∅
- Model (run 3): incorrect · Wir haben zusammen einen Ausflug gemacht. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und uns das Feuerwerk angesehen.
- Explanation: This is not one correct sentence. It mixes a present-tense modal verb with past-tense Perfekt parts, and the word order is wrong. Also, "Ausflug" is a noun and must be capitalized.
- Key: `1439|Wir haben zusammen einen Ausflug gemacht. An Silvester habe ich viel Spaß mit meiner Familie gehabt. Am Abend haben wir zusammen gegessen und uns das Feuerwerk angesehen.`

## 1730 (B1, perfekt-error) — judged: missed

- Learner: Die Silvester nacht habe ich nach Mexiko geflogen und mit meine Familie viel Spaß haben.
- Gold: Die Silvesternacht bin ich nach Mexiko geflogen und habe mit meiner Familie viel Spaß gehabt .
- Gold Perfekt: bin geflogen habe gehabt
- Edits: R:ORTH: Silvester nacht -> Silvesternacht; R:AUX: habe -> bin; M:AUX: ∅ -> habe; R:DET:FORM: meine -> meiner; R:AUX:FORM: haben -> gehabt
- Model (run 1): incorrect · Die Silvesternacht habe ich nach Mexiko geflogen und mit meiner Familie viel Spaß gehabt.
- Explanation: The sentence mixes two different verb forms incorrectly. You need "hatte" instead of "haben" for the past tense, and "meiner" instead of "meine" because "Familie" is feminine and follows the dative preposition "mit".
- Key: `1730|Die Silvesternacht habe ich nach Mexiko geflogen und mit meiner Familie viel Spaß gehabt.`

## 1732 (B1, perfekt-error) — judged: missed

- Learner: Diese Sommer haben wir frei für deine besucht.
- Gold: Diesen Sommer haben wir frei für deinen Besuch .
- Gold Perfekt: (none) · note: the gold replaces the learner's Perfekt with a noun ("für deinen Besuch"), so detection is judged by hand
- Edits: R:DET:FORM: Diese -> Diesen; R:MORPH: deine -> deinen; R:OTHER: besucht -> Besuch
- Model (run 3): incorrect · Diesen Sommer haben wir dich besucht.
- Explanation: deine needs a noun after it (for example dich or deine Freunde). diese Sommer is incorrect because der Sommer is masculine, so the accusative form is diesen Sommer. The phrase frei ... besucht does not work together in this sentence.
- Key: `1732|Diesen Sommer haben wir dich besucht.`

## 2048 (B1, no-error) — judged: false-alarm

- Learner: Wir haben viel Feuerwerk angesehen, viel getrunken, viel getanzt, Silvester war sehr lustig.
- Gold: Wir haben viel Feuerwerk angesehen , viel getrunken , viel getanzt , Silvester war sehr lustig .
- Gold Perfekt: haben angesehen getrunken getanzt
- Edits: 
- Model (run 3): incorrect · Wir haben viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.
- Explanation: The verb forms are correct: you used haben with the right participles. However, you cannot join two complete sentences with only a comma; you need a word like “und” or a full stop before “Silvester”.
- Key: `2048|Wir haben viel Feuerwerk angesehen, viel getrunken und viel getanzt. Silvester war sehr lustig.`

## 2107 (A2, perfekt-error) — judged: missed

- Learner: Im Sommer besuchte ich meine Tante in Frankreich und ich worde viele dinge bracten mit.
- Gold: Im Sommer besuchte ich meine Tante in Frankreich und ich habe viele Dinge mitgebracht .
- Gold Perfekt: habe mitgebracht
- Edits: R:AUX: worde -> habe; R:OTHER: bracten mit -> mitgebracht
- Model (run 3): incorrect · Im Sommer besuchte ich meine Tante in Frankreich und ich brachte viele Dinge mit.
- Explanation: The sentence is not correct German. The verb "werden" is conjugated incorrectly; it should be "wurde". Also, "mitbringen" is a separable verb, so the prefix "mit" must go to the end of the sentence.
- Key: `2107|Im Sommer besuchte ich meine Tante in Frankreich und ich brachte viele Dinge mit.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 1): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner in Deutschland beworben.
- Explanation: Your sentence is not correct. "Harren" should be "Herren", and "letze Monat" needs the ending "letzten Monat". Also, "bewerben" is reflexive here: you must say "sich bei einer Agentur bewerben", so you need "mich" and "bei", and "Agentur" is feminine ("eine Au-pair-Agentur").
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner in Deutschland beworben.`

## 2177 (B1, perfekt-error) — judged: found

- Learner: Leider ich möchte mich sagen, dass ich unzufrieden bin, weil ich nach Deutschland bekommt, finde mich in ein Gastfamilie das sind in ein sehr klein Haus wohnt und weitwig von die Stadt das ich wohnen möchte.
- Gold: Leider möchte ich sagen , dass ich unzufrieden bin , weil ich nach Deutschland gekommen bin . Ich befinde mich in einer Gastfamilie , die in einem sehr kleinen Haus wohnt und weit weg von der Stadt , in der ich wohnen möchte .
- Gold Perfekt: gekommen bin
- Edits: U:PRON: ich -> ∅; R:PRON:FORM: mich -> ich; R:OTHER: bekommt , -> gekommen bin . Ich; R:VERB: finde -> befinde; R:DET:FORM: ein -> einer; R:PRON:FORM: das -> die; U:AUX: sind -> ∅; R:DET:FORM: ein -> einem; R:ADJ:FORM: klein -> kleinen; R:OTHER: weitwig -> weit weg; R:DET:FORM: die -> der; M:OTHER: ∅ -> , in; R:MORPH: das -> der
- Model (run 1): incorrect · Leider muss ich sagen, dass ich unzufrieden bin, weil ich in Deutschland angekommen bin und mich in einer Gastfamilie befinde, die in einem sehr kleinen Haus wohnt und weit von der Stadt entfernt ist, in der ich wohnen möchte.
- Explanation: This sentence has several mistakes: word order after 'Leider', 'möchte mich sagen' is not correct German, 'bekommen' means to receive (not to arrive), 'in ein Gastfamilie' needs dative 'in einer Gastfamilie', 'das sind' is wrong here, 'weitwig' is misspelled, and 'die Stadt' needs dative 'der Stadt'.
- Key: `2177|Leider muss ich sagen, dass ich unzufrieden bin, weil ich in Deutschland angekommen bin und mich in einer Gastfamilie befinde, die in einem sehr kleinen Haus wohnt und weit von der Stadt entfernt ist, in der ich wohnen möchte.`

## 2182 (B1, perfekt-error) — judged: found

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 2): incorrect · Ich habe Service gehabt.
- Explanation: After the preposition "für", you need the accusative case, so it must be "mich", not "ich". Also, the Perfekt needs an auxiliary verb like "habe"; "gehabt" cannot stand alone.
- Key: `2182|Ich habe Service gehabt.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 1): incorrect · Ich möchte Sie bitten, mir 500 € für diese Bewerbung zurückzuzahlen, weil es viel gekostet hat.
- Explanation: gekostet needs an auxiliary verb to form the Perfekt, for example es hat viel gekostet. Also, kosten is not used with ich as the subject when something costs money. The phrase zurück habe has the wrong word order; the verb must be in the correct position.
- Key: `2185|Ich möchte Sie bitten, mir 500 € für diese Bewerbung zurückzuzahlen, weil es viel gekostet hat.`

## 2210 (B1, no-error) — judged: false-alarm

- Learner: Später sind wir ins Kino gegangen, dann nach hause zurück, Dann haben wir noch einmal zusammen gekocht.
- Gold: Später sind wir ins Kino gegangen , dann nach Hause zurück . Dann haben wir noch einmal zusammen gekocht .
- Gold Perfekt: sind gegangen haben gekocht
- Edits: 
- Model (run 2): incorrect · Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgefahren. Dann haben wir noch einmal zusammen gekocht.
- Explanation: The first and the last part are correct. The middle part “dann nach Hause zurück” is missing a verb; you need an auxiliary verb and a participle, for example “sind wir nach Hause zurückgefahren”.
- Key: `2210|Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgefahren. Dann haben wir noch einmal zusammen gekocht.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 1): incorrect · Wie viel wog das Baby bei der Geburt?
- Explanation: kg cannot be born, so the sentence is missing a subject. Only people or animals can be born. For weight, use "wie viel" instead of "wie viele".
- Key: `2323|Wie viel wog das Baby bei der Geburt?`

## 1322 (A2, no-error) — judged: sentence-false-alarm

- Learner: Mein Freund Jens ich hab´s gehört du bist Vater geworden.
- Gold: Mein Freund Jens , ich hab´s gehört , du bist Vater geworden .
- Gold Perfekt: gehört bist geworden · note: the only edit joins the apostrophe in "hab ´s", which the app's spacing already does ("hab´s")
- Edits: R:ORTH: hab ´s -> hab´s
- Model (run 2): incorrect · Mein Freund Jens, ich hab's gehört, dass du Vater geworden bist.
- Explanation: The sentence is missing a conjunction like "dass" to connect the two parts. It should be "Mein Freund Jens, ich hab's gehört, dass du Vater geworden bist."
- Key: `1322|Mein Freund Jens, ich hab's gehört, dass du Vater geworden bist.`

## 1439 (B1, perfekt-error) — judged: found

- Learner: Wir können zusammen ein ausflug machen an Silvester habe ich viel spaß mit meiner familie gemacht Am Abend wir haben - zusammen gegessen und wir auch uns das Feuerwerk angesehen haben.
- Gold: Wir können zusammen einen Ausflug machen . An Silvester habe ich viel Spaß mit meiner Familie gemacht . Am Abend haben wir zusammen gegessen und wir haben uns auch das Feuerwerk angesehen .
- Gold Perfekt: habe gemacht haben gegessen haben angesehen
- Edits: R:OTHER: ein -> einen; R:WO: wir haben -> haben wir; M:AUX: ∅ -> haben; R:WO: auch uns -> uns auch; U:AUX: haben -> ∅
- Model (run 2): incorrect · Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gemacht. Am Abend haben wir zusammen gegessen und uns das Feuerwerk angesehen.
- Explanation: This is not correct German. The sentence has several problems: "ein ausflug machen" should be "einen Ausflug machen" (Akkusativ), "habe ich viel spaß gemacht" mixes present and past incorrectly, "Am Abend wir haben" has wrong word order (verb must be second), and "wir auch uns das Feuerwerk angesehen haben" has wrong word order and an extra "haben".
- Key: `1439|Wir können zusammen einen Ausflug machen. An Silvester habe ich viel Spaß mit meiner Familie gemacht. Am Abend haben wir zusammen gegessen und uns das Feuerwerk angesehen.`

## 2042 (B1, perfekt-error) — judged: missed

- Learner: Jettz hohe ich meine Arbeitserlaubniss bekommen.
- Gold: Jetzt habe ich meine Arbeitserlaubnis bekommen .
- Gold Perfekt: habe bekommen
- Edits: R:SPELL: Jettz -> Jetzt; R:OTHER: hohe -> habe; R:SPELL: Arbeitserlaubniss -> Arbeitserlaubnis
- Model (run 2): incorrect · Jetzt hoffe ich, meine Arbeitserlaubnis zu bekommen.
- Explanation: “hohe” is not the correct verb form; it should be “ich hoffe” because the verb must agree with “ich” and stand in second position. After “hoffen,” you need “zu” + infinitive: “hoffen, etwas zu bekommen.” Also, “Jetzt” and “Arbeitserlaubnis” are misspelled.
- Key: `2042|Jetzt hoffe ich, meine Arbeitserlaubnis zu bekommen.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 2): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner beworben.
- Explanation: The verb "bewerben" is reflexive when it means "to apply", so you need "sich beworben" (you are missing "mich"). "Agentur" is feminine, so it is "eine Agentur" / "der Agentur", and you apply "bei" an agency, not "nach Deutschland". Also, "letzten Monat" needs the ending -n, and the salutation is "Damen und Herren".
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei der Au-pair-Agentur Schultz & Partner beworben.`

## 2177 (B1, perfekt-error) — judged: found

- Learner: Leider ich möchte mich sagen, dass ich unzufrieden bin, weil ich nach Deutschland bekommt, finde mich in ein Gastfamilie das sind in ein sehr klein Haus wohnt und weitwig von die Stadt das ich wohnen möchte.
- Gold: Leider möchte ich sagen , dass ich unzufrieden bin , weil ich nach Deutschland gekommen bin . Ich befinde mich in einer Gastfamilie , die in einem sehr kleinen Haus wohnt und weit weg von der Stadt , in der ich wohnen möchte .
- Gold Perfekt: gekommen bin
- Edits: U:PRON: ich -> ∅; R:PRON:FORM: mich -> ich; R:OTHER: bekommt , -> gekommen bin . Ich; R:VERB: finde -> befinde; R:DET:FORM: ein -> einer; R:PRON:FORM: das -> die; U:AUX: sind -> ∅; R:DET:FORM: ein -> einem; R:ADJ:FORM: klein -> kleinen; R:OTHER: weitwig -> weit weg; R:DET:FORM: die -> der; M:OTHER: ∅ -> , in; R:MORPH: das -> der
- Model (run 2): incorrect · Leider möchte ich sagen, dass ich unzufrieden bin, weil ich in Deutschland angekommen bin und mich in einer Gastfamilie befinde, die in einem sehr kleinen Haus wohnt und weit von der Stadt entfernt ist, in der ich wohnen möchte.
- Explanation: This sentence has several mistakes: word order after 'Leider', 'möchte mich sagen' is not correct German, 'bekommen' is the wrong verb for arriving, 'in ein Gastfamilie' needs the dative case, 'das sind' is wrong, 'weitwig' is misspelled, and 'die Stadt' needs the dative case.
- Key: `2177|Leider möchte ich sagen, dass ich unzufrieden bin, weil ich in Deutschland angekommen bin und mich in einer Gastfamilie befinde, die in einem sehr kleinen Haus wohnt und weit von der Stadt entfernt ist, in der ich wohnen möchte.`

## 2185 (B1, perfekt-error) — judged: missed

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 2): incorrect · Ich möchte Sie bitten, diese Bewerbung zu erstatten, und ich möchte die Zahlung von 500 € zurückhaben.
- Explanation: The sentence is not correct German. The verb "kosten" cannot be used with "ich" as the subject to mean "it cost me"; you need "mir" (dative) and "hat gekostet". Also, "zurück haben" is not separated correctly, and "haben" should be conjugated as "habe" only with "ich", but here the word order and meaning are wrong.
- Key: `2185|Ich möchte Sie bitten, diese Bewerbung zu erstatten, und ich möchte die Zahlung von 500 € zurückhaben.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 2): incorrect · Wie viel wogst du bei der Geburt?
- Explanation: This is not correct German. Kilograms cannot be born; only people or animals are born. If you want to ask about birth weight, you can say: 'Wie viel wogst du bei der Geburt?'
- Key: `2323|Wie viel wogst du bei der Geburt?`

## 1322 (A2, no-error) — judged: sentence-false-alarm

- Learner: Mein Freund Jens ich hab´s gehört du bist Vater geworden.
- Gold: Mein Freund Jens , ich hab´s gehört , du bist Vater geworden .
- Gold Perfekt: gehört bist geworden · note: the only edit joins the apostrophe in "hab ´s", which the app's spacing already does ("hab´s")
- Edits: R:ORTH: hab ´s -> hab´s
- Model (run 3): incorrect · Mein Freund Jens, ich habe gehört, dass du Vater geworden bist.
- Explanation: This is not a correct German sentence because the parts are not connected. "Mein Freund Jens" needs a comma or a full stop, and "ich hab's gehört" and "du bist Vater geworden" need a word like "dass" or a full stop between them. "Bist geworden" is correct: werden expresses a change of state, so it takes sein in the Perfekt.
- Key: `1322|Mein Freund Jens, ich habe gehört, dass du Vater geworden bist.`

## 2042 (B1, perfekt-error) — judged: missed

- Learner: Jettz hohe ich meine Arbeitserlaubniss bekommen.
- Gold: Jetzt habe ich meine Arbeitserlaubnis bekommen .
- Gold Perfekt: habe bekommen
- Edits: R:SPELL: Jettz -> Jetzt; R:OTHER: hohe -> habe; R:SPELL: Arbeitserlaubniss -> Arbeitserlaubnis
- Model (run 3): incorrect · Jetzt hoffe ich, dass ich meine Arbeitserlaubnis bekomme.
- Explanation: hohe is not the correct verb form; it should be hoffe (ich hoffe). Also, a word is missing: after hoffen you need dass or zu before the second verb. Jetzt and Arbeitserlaubnis are also misspelled.
- Key: `2042|Jetzt hoffe ich, dass ich meine Arbeitserlaubnis bekomme.`

## 2105 (A2, other-errors) — judged: false-alarm

- Learner: Heute habe ich meine Prüfung in Schule gemacht.
- Gold: Heute habe ich meine Prüfung in der Schule gemacht .
- Gold Perfekt: habe gemacht
- Edits: M:DET: ∅ -> der
- Model (run 3): incorrect · Heute habe ich meine Prüfung in der Schule geschrieben.
- Explanation: in Schule is missing the article: it should be in der Schule because in with a location takes the dative case. Also, eine Prüfung machen is not idiomatic; we say eine Prüfung schreiben.
- Key: `2105|Heute habe ich meine Prüfung in der Schule geschrieben.`

## 2176 (B1, perfekt-error) — judged: found

- Learner: Sehr geehrte Damen und Harren, letze Monat habe ich ein Au-pair Agentur Schultz & Partner nach Deutschland bewerbt.
- Gold: Sehr geehrte Damen und Herren , letzten Monat habe ich mich als ein Au-pair bei der Agentur Schultz & Partner nach Deutschland beworben .
- Gold Perfekt: (none)
- Edits: R:NOUN: Harren -> Herren; R:SPELL: letze -> letzten; M:PRON: ∅ -> mich; M:ADP: ∅ -> als; M:ADP: ∅ -> bei; M:DET: ∅ -> der; R:VERB:FORM: bewerbt -> beworben
- Model (run 3): incorrect · Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei einer Au-pair-Agentur Schultz & Partner um eine Stelle beworben.
- Explanation: The sentence is not correct German. "Harren" should be "Herren", "letze" should be "letzten", and "ein Au-pair Agentur" should be "eine Au-pair-Agentur". Also, "bewerben" needs the preposition "um" when applying for something.
- Key: `2176|Sehr geehrte Damen und Herren, letzten Monat habe ich mich bei einer Au-pair-Agentur Schultz & Partner um eine Stelle beworben.`

## 2182 (B1, perfekt-error) — judged: missed

- Learner: für ich von service gehabt.
- Gold: für das , was ich von dem Service gehabt habe .
- Gold Perfekt: gehabt habe
- Edits: M:PRON: ∅ -> das; M:PRON: ∅ -> was; M:DET: ∅ -> dem; M:AUX: ∅ -> habe
- Model (run 3): incorrect · Ich hatte Service.
- Explanation: The sentence is missing a verb. You need a verb like "hatte" or "hat" to say that you had service.
- Key: `2182|Ich hatte Service.`

## 2185 (B1, perfekt-error) — judged: found

- Learner: Ich möchte Ihnen bitten, dass ich für diese Bewerbung viel gekostet, und ich möchte die Zahlung 500 € zurück habe.
- Gold: Ich möchte Sie bitten , da ich für diese Bewerbung viel gekostet habe , und ich möchte die Zahlung , 500 € , zurück haben .
- Gold Perfekt: gekostet habe
- Edits: R:PRON:FORM: Ihnen -> Sie; R:SCONJ: dass -> da; M:AUX: ∅ -> habe; R:AUX:FORM: habe -> haben
- Model (run 3): incorrect · Ich bitte Sie, die Zahlung von 500 € für diese Bewerbung zurückzuerstatten, weil die Bewerbung viel gekostet hat.
- Explanation: The verb 'bitten' is not used with 'dass'; it needs an object and an infinitive with 'zu'. 'Gekostet' needs an auxiliary verb to form the Perfekt, for example 'hat gekostet'. 'Zurück habe' has the wrong word order; with 'möchte', the infinitive goes to the end of the sentence.
- Key: `2185|Ich bitte Sie, die Zahlung von 500 € für diese Bewerbung zurückzuerstatten, weil die Bewerbung viel gekostet hat.`

## 2210 (B1, no-error) — judged: false-alarm

- Learner: Später sind wir ins Kino gegangen, dann nach hause zurück, Dann haben wir noch einmal zusammen gekocht.
- Gold: Später sind wir ins Kino gegangen , dann nach Hause zurück . Dann haben wir noch einmal zusammen gekocht .
- Gold Perfekt: sind gegangen haben gekocht
- Edits: 
- Model (run 3): incorrect · Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgekehrt. Dann haben wir noch einmal zusammen gekocht.
- Explanation: The middle part is missing a verb: “dann nach Hause zurück” is not a complete clause. You need to say how you went home, for example “dann sind wir nach Hause zurückgekehrt”.
- Key: `2210|Später sind wir ins Kino gegangen, dann sind wir nach Hause zurückgekehrt. Dann haben wir noch einmal zusammen gekocht.`

## 2323 (A2, other-errors) — judged: ok

- Learner: Wie viele kg ist geboren?
- Gold: wievielen kg ist es geboren ?
- Gold Perfekt: ist geboren · note: "ist geboren" is right; the edit adds the missing subject "es"
- Edits: R:OTHER: Wie viele -> wievielen; M:PRON: ∅ -> es
- Model (run 3): incorrect · Wann bist du geboren?
- Explanation: Your sentence is not correct. You cannot use "Wie viele kg" with "ist geboren" because a person is not born as a weight. If you want to ask when someone was born, say "Wann bist du geboren?" (with "sein", because "geboren" describes a state of being).
- Key: `2323|Wann bist du geboren?`
