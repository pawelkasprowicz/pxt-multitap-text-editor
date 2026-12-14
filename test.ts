let passed = 0
let failed = 0
let total = 0
let running = false

let textEvents = 0
let cursorEvents = 0
let confirmEvents = 0
let previewEvents = 0

function line(): void {
    serial.writeLine("==============================")
}

function section(name: string): void {
    line()
    serial.writeLine(name)
    line()
}

function check(name: string, result: boolean): void {

    total += 1

    if (result) {
        passed += 1
        serial.writeLine("PASS | " + name)
    } else {
        failed += 1
        serial.writeLine("FAIL | " + name)
    }
}

function checkText(
    name: string,
    actual: string,
    expected: string
): void {

    check(name, actual == expected)

    if (actual != expected) {
        serial.writeLine("EXPECTED: [" + expected + "]")
        serial.writeLine("ACTUAL:   [" + actual + "]")
    }
}

function checkNumber(
    name: string,
    actual: number,
    expected: number
): void {

    check(name, actual == expected)

    if (actual != expected) {
        serial.writeLine("EXPECTED: " + expected)
        serial.writeLine("ACTUAL:   " + actual)
    }
}

function resetEditor(): void {

    multitapEditor.init()
    multitapEditor.setConfirmTime(1000)
    multitapEditor.setHoldTime(600)
    multitapEditor.setMaxLength(1024)
}

function testAutomaticInitialization(): void {

    section("1. AUTOMATIC INITIALIZATION")

    checkText(
        "Automatic initialization",
        multitapEditor.easyMultitap("2"),
        "a"
    )

    checkText(
        "Second press",
        multitapEditor.easyMultitap("2"),
        "b"
    )

    checkText(
        "Third press",
        multitapEditor.easyMultitap("2"),
        "c"
    )

    multitapEditor.confirm()

    checkText(
        "Confirmed text",
        multitapEditor.getText(),
        "c"
    )

    multitapEditor.clear()

    checkNumber(
        "Empty text length",
        multitapEditor.getLength(),
        0
    )
}

function testInitialization(): void {

    section("2. INITIALIZATION")

    resetEditor()

    checkText(
        "Empty text",
        multitapEditor.getText(),
        ""
    )

    checkNumber(
        "Cursor",
        multitapEditor.getCursor(),
        0
    )

    checkNumber(
        "Length",
        multitapEditor.getLength(),
        0
    )

    check(
        "Lowercase mode",
        multitapEditor.getInputMode() ==
        MTInputMode.Lowercase
    )

    check(
        "Insert mode",
        multitapEditor.getEditMode() ==
        MTEditMode.Insert
    )

    check(
        "No pending character",
        !multitapEditor.isPending()
    )
}

function testKeyMap(): void {

    section("3. STANDARD KEY MAP")

    resetEditor()

    let expected = [
        " 0",
        ".,?!:;1",
        "abc2",
        "def3",
        "ghi4",
        "jkl5",
        "mno6",
        "pqrs7",
        "tuv8",
        "wxyz9",
        "+-*/=()@%&",
        "#"
    ]

    for (let i = 0; i < 12; i++) {

        checkText(
            "Key " + i,
            multitapEditor.getKeyCharacters(i),
            expected[i]
        )
    }
}

function testEasyMultitap(): void {

    section("4. EASY MULTITAP")

    resetEditor()

    checkText(
        "2 -> a",
        multitapEditor.easyMultitap("2"),
        "a"
    )

    checkText(
        "22 -> b",
        multitapEditor.easyMultitap("2"),
        "b"
    )

    checkText(
        "222 -> c",
        multitapEditor.easyMultitap("2"),
        "c"
    )

    checkText(
        "2224 -> cg",
        multitapEditor.easyMultitap("4"),
        "cg"
    )

    checkText(
        "22244 -> ch",
        multitapEditor.easyMultitap("4"),
        "ch"
    )

    checkText(
        "Confirmed part",
        multitapEditor.getText(),
        "c"
    )

    multitapEditor.confirm()

    checkText(
        "Final text",
        multitapEditor.getText(),
        "ch"
    )

    checkNumber(
        "Final length",
        multitapEditor.getLength(),
        2
    )
}

function testEasyQwerty(): void {

    section("5. EASY QWERTY")

    resetEditor()

    checkText(
        "Character H",
        multitapEditor.easyQwerty("H"),
        "H"
    )

    checkText(
        "Character e",
        multitapEditor.easyQwerty("e"),
        "He"
    )

    checkText(
        "Multiple characters",
        multitapEditor.easyQwerty("llo"),
        "Hello"
    )

    checkText(
        "Space and text",
        multitapEditor.easyQwerty(" World"),
        "Hello World"
    )

    checkText(
        "Confirmed text",
        multitapEditor.getText(),
        "Hello World"
    )

    checkNumber(
        "Length",
        multitapEditor.getLength(),
        11
    )

    checkNumber(
        "Cursor",
        multitapEditor.getCursor(),
        11
    )
}

function testAllKeys(): void {

    section("6. ALL MULTITAP CHARACTERS")

    resetEditor()

    let keys = [
        "0", "1", "2", "3", "4", "5",
        "6", "7", "8", "9", "*"
    ]

    let maps = [
        " 0",
        ".,?!:;1",
        "abc2",
        "def3",
        "ghi4",
        "jkl5",
        "mno6",
        "pqrs7",
        "tuv8",
        "wxyz9",
        "+-*/=()@%&"
    ]

    for (let k = 0; k < keys.length; k++) {

        multitapEditor.clear()

        for (let i = 0; i < maps[k].length; i++) {

            checkText(
                "Key " + keys[k] + " press " + (i + 1),
                multitapEditor.easyMultitap(keys[k]),
                maps[k].charAt(i)
            )
        }

        checkText(
            "Key " + keys[k] + " wrap",
            multitapEditor.easyMultitap(keys[k]),
            maps[k].charAt(0)
        )
    }
}

function testUppercase(): void {

    section("7. UPPERCASE MULTITAP")

    resetEditor()

    multitapEditor.setInputMode(
        MTInputMode.Uppercase
    )

    let keys = [
        "2", "3", "4", "5",
        "6", "7", "8", "9"
    ]

    let maps = [
        "ABC2",
        "DEF3",
        "GHI4",
        "JKL5",
        "MNO6",
        "PQRS7",
        "TUV8",
        "WXYZ9"
    ]

    for (let k = 0; k < keys.length; k++) {

        multitapEditor.clear()

        for (let i = 0; i < maps[k].length; i++) {

            checkText(
                "Uppercase key " + keys[k] +
                " press " + (i + 1),
                multitapEditor.easyMultitap(keys[k]),
                maps[k].charAt(i)
            )
        }
    }
}

function testInvalidKeys(): void {

    section("8. INVALID INPUT")

    resetEditor()

    multitapEditor.setText("ABC")

    checkText(
        "Empty key ignored",
        multitapEditor.easyMultitap(""),
        "ABC"
    )

    checkText(
        "Letter ignored",
        multitapEditor.easyMultitap("A"),
        "ABC"
    )

    checkText(
        "Multiple digits ignored",
        multitapEditor.easyMultitap("22"),
        "ABC"
    )

    checkText(
        "Unknown symbol ignored",
        multitapEditor.easyMultitap("@"),
        "ABC"
    )

    checkText(
        "Empty QWERTY input",
        multitapEditor.easyQwerty(""),
        "ABC"
    )
}

function testMixedInput(): void {

    section("9. MIXED MULTITAP AND QWERTY")

    resetEditor()

    multitapEditor.easyMultitap("2")
    multitapEditor.easyMultitap("2")
    multitapEditor.easyMultitap("2")

    checkText(
        "Multitap pending",
        multitapEditor.getPreviewText(),
        "c"
    )

    checkText(
        "QWERTY confirms pending",
        multitapEditor.easyQwerty("at"),
        "cat"
    )

    checkText(
        "Multitap after QWERTY",
        multitapEditor.easyMultitap("0"),
        "cat "
    )

    checkText(
        "Mixed final text",
        multitapEditor.easyQwerty("dog"),
        "cat dog"
    )
}

function testAutomaticConfirmation(): void {

    section("10. AUTOMATIC CONFIRMATION")

    resetEditor()

    multitapEditor.setConfirmTime(300)

    multitapEditor.easyMultitap("2")

    check(
        "Pending active",
        multitapEditor.isPending()
    )

    basic.pause(400)

    checkText(
        "Automatically confirmed",
        multitapEditor.getText(),
        "a"
    )

    check(
        "Pending cleared",
        !multitapEditor.isPending()
    )

    checkText(
        "Same key starts new letter",
        multitapEditor.easyMultitap("2"),
        "aa"
    )
}

function testLongPress(): void {

    section("11. LONG PRESS DIGITS")

    resetEditor()

    for (let i = 0; i <= 9; i++) {
        multitapEditor.hold(i)
    }

    checkText(
        "All digits",
        multitapEditor.getText(),
        "0123456789"
    )

    checkNumber(
        "Digit length",
        multitapEditor.getLength(),
        10
    )

    multitapEditor.clear()

    multitapEditor.setHoldTime(300)

    multitapEditor.keyDown(MTKey.K2)

    basic.pause(100)

    multitapEditor.keyUp(MTKey.K2)

    checkText(
        "Physical short press",
        multitapEditor.getPreviewText(),
        "a"
    )

    multitapEditor.confirm()

    multitapEditor.keyDown(MTKey.K4)

    basic.pause(400)

    multitapEditor.keyUp(MTKey.K4)

    checkText(
        "Physical long press",
        multitapEditor.getText(),
        "a4"
    )
}

function testInputModes(): void {

    section("12. INPUT MODES")

    resetEditor()

    multitapEditor.easyMultitap("#")

    check(
        "Hash changes to uppercase",
        multitapEditor.getInputMode() ==
        MTInputMode.Uppercase
    )

    checkText(
        "Uppercase A",
        multitapEditor.easyMultitap("2"),
        "A"
    )

    multitapEditor.easyMultitap("#")

    check(
        "Hash changes to lowercase",
        multitapEditor.getInputMode() ==
        MTInputMode.Lowercase
    )

    checkText(
        "Lowercase d",
        multitapEditor.easyMultitap("3"),
        "Ad"
    )

    multitapEditor.setInputMode(
        MTInputMode.Numeric
    )

    checkText(
        "Numeric input",
        multitapEditor.easyMultitap("7"),
        "Ad7"
    )

    multitapEditor.hold(MTKey.Hash)

    check(
        "Exit numeric mode",
        multitapEditor.getInputMode() ==
        MTInputMode.Lowercase
    )
}

function testCursor(): void {

    section("13. CURSOR")

    resetEditor()

    multitapEditor.setText("ABCDE")

    multitapEditor.setCursor(2)

    checkNumber(
        "Cursor position",
        multitapEditor.getCursor(),
        2
    )

    checkText(
        "Character under cursor",
        multitapEditor.getCursorCharacter(),
        "C"
    )

    multitapEditor.moveCursor(-1)

    checkNumber(
        "Move left",
        multitapEditor.getCursor(),
        1
    )

    multitapEditor.moveCursor(2)

    checkNumber(
        "Move right",
        multitapEditor.getCursor(),
        3
    )

    multitapEditor.execute(MTCommand.Home)

    checkNumber(
        "Home",
        multitapEditor.getCursor(),
        0
    )

    multitapEditor.execute(MTCommand.End)

    checkNumber(
        "End",
        multitapEditor.getCursor(),
        5
    )

    multitapEditor.setCursor(100)

    checkNumber(
        "Upper limit",
        multitapEditor.getCursor(),
        5
    )

    multitapEditor.setCursor(-100)

    checkNumber(
        "Lower limit",
        multitapEditor.getCursor(),
        0
    )
}

function testEditing(): void {

    section("14. INSERT AND OVERWRITE")

    resetEditor()

    multitapEditor.setText("ABCD")
    multitapEditor.setCursor(2)

    checkText(
        "Insert",
        multitapEditor.easyQwerty("X"),
        "ABXCD"
    )

    multitapEditor.setEditMode(
        MTEditMode.Overwrite
    )

    multitapEditor.setCursor(2)

    checkText(
        "Overwrite",
        multitapEditor.easyQwerty("Y"),
        "ABYCD"
    )

    multitapEditor.setCursor(2)
    multitapEditor.replaceCharacter("Z")

    checkText(
        "Replace",
        multitapEditor.getText(),
        "ABZCD"
    )

    checkNumber(
        "Cursor unchanged",
        multitapEditor.getCursor(),
        2
    )

    multitapEditor.setEditMode(
        MTEditMode.Insert
    )

    check(
        "Insert mode restored",
        multitapEditor.getEditMode() ==
        MTEditMode.Insert
    )
}

function testDelete(): void {

    section("15. DELETE AND BACKSPACE")

    resetEditor()

    multitapEditor.setText("ABCDE")
    multitapEditor.setCursor(2)

    multitapEditor.deleteCharacter()

    checkText(
        "Delete C",
        multitapEditor.getText(),
        "ABDE"
    )

    multitapEditor.backspace()

    checkText(
        "Backspace B",
        multitapEditor.getText(),
        "ADE"
    )

    checkNumber(
        "Cursor after backspace",
        multitapEditor.getCursor(),
        1
    )

    multitapEditor.setCursor(0)
    multitapEditor.backspace()

    checkText(
        "Backspace at beginning",
        multitapEditor.getText(),
        "ADE"
    )

    multitapEditor.execute(MTCommand.End)
    multitapEditor.deleteCharacter()

    checkText(
        "Delete at end",
        multitapEditor.getText(),
        "ADE"
    )
}

function testDisplay(): void {

    section("16. DISPLAY WINDOW")

    resetEditor()

    multitapEditor.setText("ABCDEFGHIJ")
    multitapEditor.setWindowWidth(4)
    multitapEditor.setCursor(0)

    checkText(
        "First window",
        multitapEditor.getVisibleText(),
        "ABCD"
    )

    checkNumber(
        "First window start",
        multitapEditor.getWindowStart(),
        0
    )

    multitapEditor.setCursor(6)

    checkText(
        "Scrolled window",
        multitapEditor.getVisibleText(),
        "DEFG"
    )

    checkNumber(
        "Scrolled window start",
        multitapEditor.getWindowStart(),
        3
    )

    checkNumber(
        "Visible cursor",
        multitapEditor.getVisibleCursor(),
        3
    )

    checkText(
        "Before cursor",
        multitapEditor.getTextBeforeCursor(),
        "ABCDEF"
    )

    checkText(
        "After cursor",
        multitapEditor.getTextAfterCursor(),
        "GHIJ"
    )

    multitapEditor.execute(MTCommand.Up)

    checkNumber(
        "Cursor up",
        multitapEditor.getCursor(),
        2
    )

    multitapEditor.execute(MTCommand.Down)

    checkNumber(
        "Cursor down",
        multitapEditor.getCursor(),
        6
    )
}

function testCustomMap(): void {

    section("17. CUSTOM KEY MAP")

    resetEditor()

    multitapEditor.setKeyCharacters(
        MTKey.K2,
        "xyz2"
    )

    checkText(
        "Custom mapping",
        multitapEditor.getKeyCharacters(MTKey.K2),
        "xyz2"
    )

    checkText(
        "Custom first character",
        multitapEditor.easyMultitap("2"),
        "x"
    )

    checkText(
        "Custom second character",
        multitapEditor.easyMultitap("2"),
        "y"
    )

    checkText(
        "Custom third character",
        multitapEditor.easyMultitap("2"),
        "z"
    )

    multitapEditor.confirm()

    multitapEditor.setInputMode(
        MTInputMode.Uppercase
    )

    checkText(
        "Custom uppercase",
        multitapEditor.easyMultitap("2"),
        "zX"
    )

    resetEditor()

    checkText(
        "Default mapping restored",
        multitapEditor.getKeyCharacters(MTKey.K2),
        "abc2"
    )
}

function testMaximumLength(): void {

    section("18. MAXIMUM LENGTH")

    resetEditor()

    multitapEditor.setMaxLength(5)

    checkText(
        "QWERTY length limit",
        multitapEditor.easyQwerty("ABCDEFG"),
        "ABCDE"
    )

    checkNumber(
        "Maximum length",
        multitapEditor.getLength(),
        5
    )

    checkText(
        "Multitap length limit",
        multitapEditor.easyMultitap("2"),
        "ABCDE"
    )

    multitapEditor.setMaxLength(3)

    checkText(
        "Reduced text",
        multitapEditor.getText(),
        "ABC"
    )

    checkNumber(
        "Reduced cursor",
        multitapEditor.getCursor(),
        3
    )

    multitapEditor.setCursor(1)

    multitapEditor.setEditMode(
        MTEditMode.Overwrite
    )

    checkText(
        "Overwrite at limit",
        multitapEditor.easyQwerty("X"),
        "AXC"
    )
}

function testCancelAndClear(): void {

    section("19. CANCEL AND CLEAR")

    resetEditor()

    multitapEditor.setText("ABC")

    multitapEditor.easyMultitap("2")

    checkText(
        "Pending preview",
        multitapEditor.getPreviewText(),
        "ABCa"
    )

    multitapEditor.cancelCharacter()

    checkText(
        "Text preserved",
        multitapEditor.getText(),
        "ABC"
    )

    check(
        "Pending cancelled",
        !multitapEditor.isPending()
    )

    multitapEditor.clear()

    checkText(
        "Text cleared",
        multitapEditor.getText(),
        ""
    )

    checkNumber(
        "Cursor reset",
        multitapEditor.getCursor(),
        0
    )
}

function testCommands(): void {

    section("20. EDITOR COMMANDS")

    resetEditor()

    multitapEditor.easyQwerty("A")

    multitapEditor.execute(MTCommand.Space)

    multitapEditor.easyQwerty("B")

    multitapEditor.execute(MTCommand.Enter)

    multitapEditor.easyQwerty("C")

    checkText(
        "Space and newline",
        multitapEditor.getText(),
        "A B\nC"
    )

    multitapEditor.execute(
        MTCommand.ChangeEditMode
    )

    check(
        "Overwrite command",
        multitapEditor.getEditMode() ==
        MTEditMode.Overwrite
    )

    multitapEditor.execute(
        MTCommand.ChangeEditMode
    )

    check(
        "Insert command",
        multitapEditor.getEditMode() ==
        MTEditMode.Insert
    )

    multitapEditor.execute(MTCommand.Clear)

    checkText(
        "Clear command",
        multitapEditor.getText(),
        ""
    )
}

function testEvents(): void {

    section("21. EVENTS")

    resetEditor()

    basic.pause(100)

    textEvents = 0
    cursorEvents = 0
    confirmEvents = 0
    previewEvents = 0

    multitapEditor.easyMultitap("2")

    basic.pause(100)

    check(
        "Preview event",
        previewEvents > 0
    )

    multitapEditor.confirm()

    basic.pause(100)

    check(
        "Text event",
        textEvents > 0
    )

    check(
        "Cursor event",
        cursorEvents > 0
    )

    check(
        "Confirmation event",
        confirmEvents > 0
    )
}

function testManualUpdate(): void {

    section("22. MANUAL UPDATE")

    resetEditor()

    multitapEditor.tap(MTKey.K2)

    multitapEditor.update()

    checkText(
        "Preview preserved",
        multitapEditor.getPreviewText(),
        "a"
    )

    multitapEditor.confirm()
    multitapEditor.update()

    checkText(
        "Confirmed text",
        multitapEditor.getText(),
        "a"
    )
}

function testStressQwerty(): void {

    section("23. STRESS QWERTY 1024")

    resetEditor()

    let pattern = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

    let start = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.easyQwerty(
            pattern.charAt(i % pattern.length)
        )

        if ((i + 1) % 128 == 0) {
            serial.writeLine("WRITTEN: " + (i + 1))
        }
    }

    let writeTime = input.runningTime() - start

    checkNumber(
        "Stress length",
        multitapEditor.getLength(),
        1024
    )

    checkNumber(
        "Stress cursor",
        multitapEditor.getCursor(),
        1024
    )

    let result = multitapEditor.getText()
    let errors = 0

    for (let i = 0; i < 1024; i++) {

        if (
            result.charAt(i) !=
            pattern.charAt(i % pattern.length)
        ) {
            errors += 1
        }
    }

    checkNumber(
        "Character errors",
        errors,
        0
    )

    serial.writeLine(
        "WRITE TIME: " + writeTime + " ms"
    )

    start = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.backspace()

        if ((i + 1) % 128 == 0) {
            serial.writeLine("DELETED: " + (i + 1))
        }
    }

    let deleteTime = input.runningTime() - start

    checkNumber(
        "Final length",
        multitapEditor.getLength(),
        0
    )

    checkNumber(
        "Final cursor",
        multitapEditor.getCursor(),
        0
    )

    serial.writeLine(
        "DELETE TIME: " + deleteTime + " ms"
    )
}

function testStressMultitap(): void {

    section("24. STRESS MULTITAP 1024")

    resetEditor()

    let start = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        if (i % 2 == 0) {
            multitapEditor.easyMultitap("2")
        } else {
            multitapEditor.easyMultitap("3")
        }

        if ((i + 1) % 128 == 0) {
            serial.writeLine("WRITTEN: " + (i + 1))
        }
    }

    multitapEditor.confirm()

    let writeTime = input.runningTime() - start

    checkNumber(
        "Multitap stress length",
        multitapEditor.getLength(),
        1024
    )

    checkNumber(
        "Multitap stress cursor",
        multitapEditor.getCursor(),
        1024
    )

    let result = multitapEditor.getText()
    let errors = 0

    for (let i = 0; i < 1024; i++) {

        let expected = "a"

        if (i % 2 != 0) {
            expected = "d"
        }

        if (result.charAt(i) != expected) {
            errors += 1
        }
    }

    checkNumber(
        "Multitap character errors",
        errors,
        0
    )

    serial.writeLine(
        "WRITE TIME: " + writeTime + " ms"
    )

    start = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.backspace()

        if ((i + 1) % 128 == 0) {
            serial.writeLine("DELETED: " + (i + 1))
        }
    }

    let deleteTime = input.runningTime() - start

    checkNumber(
        "Final length",
        multitapEditor.getLength(),
        0
    )

    checkNumber(
        "Final cursor",
        multitapEditor.getCursor(),
        0
    )

    serial.writeLine(
        "DELETE TIME: " + deleteTime + " ms"
    )
}

function runTests(): void {

    if (running) {
        return
    }

    running = true

    passed = 0
    failed = 0
    total = 0

    line()
    serial.writeLine("MULTITAP TEXT EDITOR")
    serial.writeLine("LIBRARY TEST v0.0.5")
    line()

    multitapEditor.clear()

    testAutomaticInitialization()
    testInitialization()
    testKeyMap()
    testEasyMultitap()
    testEasyQwerty()
    testAllKeys()
    testUppercase()
    testInvalidKeys()
    testMixedInput()
    testAutomaticConfirmation()
    testLongPress()
    testInputModes()
    testCursor()
    testEditing()
    testDelete()
    testDisplay()
    testCustomMap()
    testMaximumLength()
    testCancelAndClear()
    testCommands()
    testEvents()
    testManualUpdate()
    testStressQwerty()
    testStressMultitap()

    line()
    serial.writeLine("FINAL REPORT v0.0.5")
    line()

    serial.writeLine("TOTAL: " + total)
    serial.writeLine("PASSED: " + passed)
    serial.writeLine("FAILED: " + failed)

    if (failed == 0) {

        serial.writeLine("RESULT: PASS")

        basic.showIcon(IconNames.Yes)

    } else {

        serial.writeLine("RESULT: FAIL")

        basic.showIcon(IconNames.No)
    }

    line()
    serial.writeLine("PRESS A TO REPEAT")
    line()

    running = false
}

multitapEditor.onTextChanged(function () {
    textEvents += 1
})

multitapEditor.onCursorMoved(function () {
    cursorEvents += 1
})

multitapEditor.onCharacterConfirmed(function () {
    confirmEvents += 1
})

multitapEditor.onPreviewChanged(function () {
    previewEvents += 1
})

input.onButtonPressed(Button.A, function () {
    runTests()
})

serial.redirectToUSB()

basic.pause(1000)

runTests()