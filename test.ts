// tu są testy; nie będzie to kompilowane, gdy ten pakiet będzie używany jako rozszerzenie.

serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)

let passed = 0
let failed = 0
let total = 0

let eventText = 0
let eventCursor = 0
let eventConfirm = 0
let eventPreview = 0

let testRunning = false

function section(number: number, name: string): void {
    serial.writeLine("")
    serial.writeLine("==============================")
    serial.writeLine("" + number + ". " + name)
    serial.writeLine("==============================")
}

function check(
    name: string,
    actual: string,
    expected: string
): void {

    total += 1

    if (actual == expected) {
        passed += 1
        serial.writeLine("PASS | " + name)
    } else {
        failed += 1
        serial.writeLine("FAIL | " + name)
        serial.writeLine("  EXPECTED: [" + expected + "]")
        serial.writeLine("  RECEIVED: [" + actual + "]")
    }
}

function checkNumber(
    name: string,
    actual: number,
    expected: number
): void {
    check(name, "" + actual, "" + expected)
}

function checkBool(
    name: string,
    actual: boolean,
    expected: boolean
): void {
    check(
        name,
        actual ? "TRUE" : "FALSE",
        expected ? "TRUE" : "FALSE"
    )
}

function testLetter(
    name: string,
    key: MTKey,
    taps: number,
    mode: MTInputMode,
    expected: string
): void {

    multitapEditor.clear()
    multitapEditor.setInputMode(mode)

    for (let i = 0; i < taps; i++) {
        multitapEditor.tap(key)
    }

    check(
        name + " PREVIEW",
        multitapEditor.getPreviewText(),
        expected
    )

    multitapEditor.confirm()

    check(
        name + " CONFIRMED",
        multitapEditor.getText(),
        expected
    )

    checkNumber(
        name + " LENGTH",
        multitapEditor.getLength(),
        1
    )
}

function runTests(): void {

    if (testRunning) {
        return
    }

    testRunning = true

    passed = 0
    failed = 0
    total = 0

    basic.showString("TEST")

    serial.writeLine("")
    serial.writeLine("==============================")
    serial.writeLine("MULTITAP TEXT EDITOR")
    serial.writeLine("LIBRARY TEST v0.0.3")
    serial.writeLine("==============================")

    // ========================================
    // 1. INITIALIZATION
    // ========================================

    section(1, "INITIALIZATION")

    multitapEditor.init()

    check("Empty text", multitapEditor.getText(), "")
    checkNumber("Cursor", multitapEditor.getCursor(), 0)
    checkNumber("Length", multitapEditor.getLength(), 0)

    checkNumber(
        "Input mode",
        multitapEditor.getInputMode(),
        MTInputMode.Lowercase
    )

    checkNumber(
        "Edit mode",
        multitapEditor.getEditMode(),
        MTEditMode.Insert
    )

    checkBool(
        "No pending character",
        multitapEditor.isPending(),
        false
    )

    // ========================================
    // 2. KEY MAP
    // ========================================

    section(2, "KEY MAP")

    check("Key 0", multitapEditor.getKeyCharacters(MTKey.K0), " 0")
    check("Key 1", multitapEditor.getKeyCharacters(MTKey.K1), ".,?!:;1")
    check("Key 2", multitapEditor.getKeyCharacters(MTKey.K2), "abcąć2")
    check("Key 3", multitapEditor.getKeyCharacters(MTKey.K3), "defę3")
    check("Key 4", multitapEditor.getKeyCharacters(MTKey.K4), "ghi4")
    check("Key 5", multitapEditor.getKeyCharacters(MTKey.K5), "jklł5")
    check("Key 6", multitapEditor.getKeyCharacters(MTKey.K6), "mnońó6")
    check("Key 7", multitapEditor.getKeyCharacters(MTKey.K7), "pqrsś7")
    check("Key 8", multitapEditor.getKeyCharacters(MTKey.K8), "tuv8")
    check("Key 9", multitapEditor.getKeyCharacters(MTKey.K9), "wxyzźż9")
    check("Star", multitapEditor.getKeyCharacters(MTKey.Star), "+-*/=()@%&")
    check("Hash", multitapEditor.getKeyCharacters(MTKey.Hash), "#")

    // ========================================
    // 3. EXTERNAL KEYBOARD
    // ========================================

    section(3, "EXTERNAL KEYBOARD")

    multitapEditor.clear()

    multitapEditor.inputCharacter("A")

    check("Character A", multitapEditor.getText(), "A")

    multitapEditor.inputText("BCDEF")

    check("Full text", multitapEditor.getText(), "ABCDEF")
    checkNumber("Length", multitapEditor.getLength(), 6)
    checkNumber("Cursor", multitapEditor.getCursor(), 6)

    check(
        "Last character",
        multitapEditor.getLastConfirmedCharacter(),
        "F"
    )

    multitapEditor.appendText("123")

    check("Append", multitapEditor.getText(), "ABCDEF123")

    // ========================================
    // 4. BASIC MULTITAP
    // ========================================

    section(4, "BASIC MULTITAP")

    multitapEditor.init()

    multitapEditor.tap(MTKey.K2)

    check("Preview A", multitapEditor.getPreviewText(), "a")
    check("Pending A", multitapEditor.getPendingCharacter(), "a")
    check("Confirmed text empty", multitapEditor.getText(), "")
    checkBool("Pending active", multitapEditor.isPending(), true)

    multitapEditor.tap(MTKey.K2)

    check("Preview B", multitapEditor.getPreviewText(), "b")

    multitapEditor.tap(MTKey.K2)

    check("Preview C", multitapEditor.getPreviewText(), "c")

    multitapEditor.confirm()

    check("Confirmed C", multitapEditor.getText(), "c")
    checkNumber("Cursor after confirm", multitapEditor.getCursor(), 1)
    checkBool("Pending cleared", multitapEditor.isPending(), false)

    // ========================================
    // 5. AUTOMATIC CONFIRMATION
    // ========================================

    section(5, "AUTO CONFIRM")

    multitapEditor.clear()
    multitapEditor.setConfirmTime(300)

    multitapEditor.tap(MTKey.K2)

    basic.pause(500)

    check("Auto confirmed A", multitapEditor.getText(), "a")
    checkBool("Pending cleared", multitapEditor.isPending(), false)

    multitapEditor.setConfirmTime(1000)

    // ========================================
    // 6. CHANGE KEY
    // ========================================

    section(6, "CHANGE KEY")

    multitapEditor.clear()

    multitapEditor.tap(MTKey.K2)
    multitapEditor.tap(MTKey.K3)

    check("Previous confirmed", multitapEditor.getText(), "a")
    check("New pending", multitapEditor.getPendingCharacter(), "d")
    check("Full preview", multitapEditor.getPreviewText(), "ad")

    multitapEditor.confirm()

    check("Final text", multitapEditor.getText(), "ad")

    // ========================================
    // 7. LONG PRESS DIGITS
    // ========================================

    section(7, "LONG PRESS DIGITS")

    multitapEditor.clear()

    for (let i = 0; i <= 9; i++) {
        multitapEditor.hold(i)
    }

    check("All digits", multitapEditor.getText(), "0123456789")
    checkNumber("Digit length", multitapEditor.getLength(), 10)

    // ========================================
    // 8. PRESS AND RELEASE
    // ========================================

    section(8, "PRESS AND RELEASE")

    multitapEditor.clear()

    multitapEditor.setHoldTime(300)
    multitapEditor.setConfirmTime(1000)

    multitapEditor.keyDown(MTKey.K2)

    basic.pause(80)

    multitapEditor.keyUp(MTKey.K2)

    check("Short press preview", multitapEditor.getPreviewText(), "a")

    multitapEditor.confirm()

    check("Short press result", multitapEditor.getText(), "a")

    multitapEditor.keyDown(MTKey.K5)

    basic.pause(450)

    multitapEditor.keyUp(MTKey.K5)

    check("Long press result", multitapEditor.getText(), "a5")

    multitapEditor.setHoldTime(600)

    // ========================================
    // 9. INPUT MODES
    // ========================================

    section(9, "INPUT MODES")

    multitapEditor.clear()

    multitapEditor.setInputMode(MTInputMode.Uppercase)

    multitapEditor.tap(MTKey.K2)
    multitapEditor.confirm()

    check("Uppercase A", multitapEditor.getText(), "A")

    multitapEditor.setInputMode(MTInputMode.Lowercase)

    multitapEditor.tap(MTKey.K3)
    multitapEditor.confirm()

    check("Lowercase d", multitapEditor.getText(), "Ad")

    multitapEditor.setInputMode(MTInputMode.Numeric)

    multitapEditor.tap(MTKey.K7)

    check("Numeric 7", multitapEditor.getText(), "Ad7")

    multitapEditor.hold(MTKey.Hash)

    checkNumber(
        "Return to lowercase",
        multitapEditor.getInputMode(),
        MTInputMode.Lowercase
    )

    multitapEditor.tap(MTKey.Hash)

    checkNumber(
        "Change case",
        multitapEditor.getInputMode(),
        MTInputMode.Uppercase
    )

    // ========================================
    // 10. POLISH DIRECT INPUT
    // ========================================

    section(10, "POLISH DIRECT INPUT")

    multitapEditor.init()

    multitapEditor.inputText("ąćęłńóśźż")

    check(
        "Polish lowercase text",
        multitapEditor.getText(),
        "ąćęłńóśźż"
    )

    checkNumber(
        "Lowercase character count",
        multitapEditor.getLength(),
        9
    )

    multitapEditor.clear()

    multitapEditor.inputText("ĄĆĘŁŃÓŚŹŻ")

    check(
        "Polish uppercase text",
        multitapEditor.getText(),
        "ĄĆĘŁŃÓŚŹŻ"
    )

    checkNumber(
        "Uppercase character count",
        multitapEditor.getLength(),
        9
    )

    // ========================================
    // 11. ALL POLISH LOWERCASE LETTERS
    // ========================================

    section(11, "POLISH LOWERCASE MULTITAP")

    multitapEditor.init()

    testLetter(
        "LOWER A OGONEK",
        MTKey.K2, 4,
        MTInputMode.Lowercase, "ą"
    )

    testLetter(
        "LOWER C ACUTE",
        MTKey.K2, 5,
        MTInputMode.Lowercase, "ć"
    )

    testLetter(
        "LOWER E OGONEK",
        MTKey.K3, 4,
        MTInputMode.Lowercase, "ę"
    )

    testLetter(
        "LOWER L STROKE",
        MTKey.K5, 4,
        MTInputMode.Lowercase, "ł"
    )

    testLetter(
        "LOWER N ACUTE",
        MTKey.K6, 4,
        MTInputMode.Lowercase, "ń"
    )

    testLetter(
        "LOWER O ACUTE",
        MTKey.K6, 5,
        MTInputMode.Lowercase, "ó"
    )

    testLetter(
        "LOWER S ACUTE",
        MTKey.K7, 5,
        MTInputMode.Lowercase, "ś"
    )

    testLetter(
        "LOWER Z ACUTE",
        MTKey.K9, 5,
        MTInputMode.Lowercase, "ź"
    )

    testLetter(
        "LOWER Z DOT",
        MTKey.K9, 6,
        MTInputMode.Lowercase, "ż"
    )

    // ========================================
    // 12. ALL POLISH UPPERCASE LETTERS
    // ========================================

    section(12, "POLISH UPPERCASE MULTITAP")

    multitapEditor.init()

    testLetter(
        "UPPER A OGONEK",
        MTKey.K2, 4,
        MTInputMode.Uppercase, "Ą"
    )

    testLetter(
        "UPPER C ACUTE",
        MTKey.K2, 5,
        MTInputMode.Uppercase, "Ć"
    )

    testLetter(
        "UPPER E OGONEK",
        MTKey.K3, 4,
        MTInputMode.Uppercase, "Ę"
    )

    testLetter(
        "UPPER L STROKE",
        MTKey.K5, 4,
        MTInputMode.Uppercase, "Ł"
    )

    testLetter(
        "UPPER N ACUTE",
        MTKey.K6, 4,
        MTInputMode.Uppercase, "Ń"
    )

    testLetter(
        "UPPER O ACUTE",
        MTKey.K6, 5,
        MTInputMode.Uppercase, "Ó"
    )

    testLetter(
        "UPPER S ACUTE",
        MTKey.K7, 5,
        MTInputMode.Uppercase, "Ś"
    )

    testLetter(
        "UPPER Z ACUTE",
        MTKey.K9, 5,
        MTInputMode.Uppercase, "Ź"
    )

    testLetter(
        "UPPER Z DOT",
        MTKey.K9, 6,
        MTInputMode.Uppercase, "Ż"
    )

    // ========================================
    // 13. MIXED POLISH TEXT
    // ========================================

    section(13, "MIXED POLISH TEXT")

    multitapEditor.init()

    multitapEditor.inputText("Zażółć gęślą jaźń")

    check(
        "Mixed Polish sentence",
        multitapEditor.getText(),
        "Zażółć gęślą jaźń"
    )

    checkNumber(
        "Sentence length",
        multitapEditor.getLength(),
        17
    )

    multitapEditor.setText("ąęł")

    multitapEditor.setCursor(1)

    check(
        "Polish cursor character",
        multitapEditor.getCursorCharacter(),
        "ę"
    )

    multitapEditor.replaceCharacter("Ę")

    check(
        "Polish replacement",
        multitapEditor.getText(),
        "ąĘł"
    )

    multitapEditor.deleteCharacter()

    check(
        "Polish delete",
        multitapEditor.getText(),
        "ął"
    )

    multitapEditor.backspace()

    check(
        "Polish backspace",
        multitapEditor.getText(),
        "ł"
    )

    // ========================================
    // 14. CURSOR
    // ========================================

    section(14, "CURSOR")

    multitapEditor.init()

    multitapEditor.setText("ABCDEF")
    multitapEditor.setCursor(2)

    checkNumber("Cursor 2", multitapEditor.getCursor(), 2)
    check("Character C", multitapEditor.getCursorCharacter(), "C")

    multitapEditor.moveCursor(-1)

    checkNumber("Cursor 1", multitapEditor.getCursor(), 1)
    check("Character B", multitapEditor.getCursorCharacter(), "B")

    multitapEditor.moveCursor(2)

    checkNumber("Cursor 3", multitapEditor.getCursor(), 3)
    check("Character D", multitapEditor.getCursorCharacter(), "D")

    multitapEditor.execute(MTCommand.Home)

    checkNumber("Home", multitapEditor.getCursor(), 0)

    multitapEditor.execute(MTCommand.End)

    checkNumber("End", multitapEditor.getCursor(), 6)

    multitapEditor.setCursor(999)

    checkNumber("Upper limit", multitapEditor.getCursor(), 6)

    multitapEditor.setCursor(-100)

    checkNumber("Lower limit", multitapEditor.getCursor(), 0)

    // ========================================
    // 15. INSERT AND OVERWRITE
    // ========================================

    section(15, "INSERT AND OVERWRITE")

    multitapEditor.init()

    multitapEditor.setText("ABCDEF")
    multitapEditor.setCursor(2)

    multitapEditor.setEditMode(MTEditMode.Insert)
    multitapEditor.inputCharacter("X")

    check("Insert result", multitapEditor.getText(), "ABXCDEF")

    multitapEditor.setCursor(2)
    multitapEditor.setEditMode(MTEditMode.Overwrite)
    multitapEditor.inputCharacter("Y")

    check("Overwrite result", multitapEditor.getText(), "ABYCDEF")

    multitapEditor.setCursor(2)
    multitapEditor.replaceCharacter("Z")

    check("Replace result", multitapEditor.getText(), "ABZCDEF")
    checkNumber("Cursor unchanged", multitapEditor.getCursor(), 2)

    multitapEditor.execute(MTCommand.ChangeEditMode)

    checkNumber(
        "Insert mode",
        multitapEditor.getEditMode(),
        MTEditMode.Insert
    )

    // ========================================
    // 16. DELETE AND BACKSPACE
    // ========================================

    section(16, "DELETE AND BACKSPACE")

    multitapEditor.init()

    multitapEditor.setText("ABCDE")
    multitapEditor.setCursor(2)

    multitapEditor.deleteCharacter()

    check("Delete result", multitapEditor.getText(), "ABDE")

    multitapEditor.backspace()

    check("Backspace result", multitapEditor.getText(), "ADE")
    checkNumber("Cursor after backspace", multitapEditor.getCursor(), 1)

    multitapEditor.setCursor(0)
    multitapEditor.backspace()

    check("Text unchanged", multitapEditor.getText(), "ADE")

    multitapEditor.execute(MTCommand.End)
    multitapEditor.deleteCharacter()

    check("Text unchanged", multitapEditor.getText(), "ADE")

    // ========================================
    // 17. DISPLAY WINDOW
    // ========================================

    section(17, "DISPLAY WINDOW")

    multitapEditor.init()

    multitapEditor.setWindowWidth(8)
    multitapEditor.setText("0123456789ABCDEF")
    multitapEditor.setCursor(0)

    check("Visible text", multitapEditor.getVisibleText(), "01234567")
    checkNumber("Window start", multitapEditor.getWindowStart(), 0)

    multitapEditor.setCursor(10)

    check("Visible text", multitapEditor.getVisibleText(), "3456789A")
    checkNumber("Window start", multitapEditor.getWindowStart(), 3)
    checkNumber("Visible cursor", multitapEditor.getVisibleCursor(), 7)

    check(
        "Before cursor",
        multitapEditor.getTextBeforeCursor(),
        "0123456789"
    )

    check(
        "After cursor",
        multitapEditor.getTextAfterCursor(),
        "BCDEF"
    )

    multitapEditor.execute(MTCommand.Up)

    checkNumber("Cursor up", multitapEditor.getCursor(), 2)

    multitapEditor.execute(MTCommand.Down)

    checkNumber("Cursor down", multitapEditor.getCursor(), 10)

    // ========================================
    // 18. CUSTOM KEY MAP
    // ========================================

    section(18, "CUSTOM KEY MAP")

    multitapEditor.init()

    multitapEditor.setKeyCharacters(MTKey.K2, "XYZ2")

    check(
        "Custom mapping",
        multitapEditor.getKeyCharacters(MTKey.K2),
        "XYZ2"
    )

    multitapEditor.tap(MTKey.K2)
    multitapEditor.tap(MTKey.K2)
    multitapEditor.confirm()

    check("Custom result", multitapEditor.getText(), "Y")

    multitapEditor.init()

    check(
        "Default mapping",
        multitapEditor.getKeyCharacters(MTKey.K2),
        "abcąć2"
    )

    multitapEditor.setKeyCharacters(
        MTKey.K2,
        "ąćęłńóśźż"
    )

    let expectedUpper = "ĄĆĘŁŃÓŚŹŻ"

    for (let i = 0; i < 9; i++) {

        testLetter(
            "CUSTOM UPPER " + i,
            MTKey.K2,
            i + 1,
            MTInputMode.Uppercase,
            expectedUpper.charAt(i)
        )
    }

    // ========================================
    // 19. MAXIMUM LENGTH
    // ========================================

    section(19, "MAXIMUM LENGTH")

    multitapEditor.init()

    multitapEditor.setMaxLength(5)
    multitapEditor.inputText("ABCDEFGHIJ")

    check("Limited text", multitapEditor.getText(), "ABCDE")
    checkNumber("Limited length", multitapEditor.getLength(), 5)

    multitapEditor.setMaxLength(3)

    check("Reduced text", multitapEditor.getText(), "ABC")
    checkNumber("Reduced cursor", multitapEditor.getCursor(), 3)

    multitapEditor.setCursor(1)
    multitapEditor.setEditMode(MTEditMode.Overwrite)
    multitapEditor.inputCharacter("X")

    check("Overwrite at limit", multitapEditor.getText(), "AXC")

    // ========================================
    // 20. CANCEL AND CLEAR
    // ========================================

    section(20, "CANCEL AND CLEAR")

    multitapEditor.init()

    multitapEditor.setText("ABC")
    multitapEditor.tap(MTKey.K2)
    multitapEditor.cancelCharacter()

    check("Text preserved", multitapEditor.getText(), "ABC")
    checkBool("Pending cancelled", multitapEditor.isPending(), false)

    multitapEditor.execute(MTCommand.Clear)

    check("Text cleared", multitapEditor.getText(), "")
    checkNumber("Cursor reset", multitapEditor.getCursor(), 0)

    // ========================================
    // 21. SPECIAL CHARACTERS
    // ========================================

    section(21, "SPECIAL CHARACTERS")

    multitapEditor.init()

    multitapEditor.inputCharacter("A")
    multitapEditor.execute(MTCommand.Space)
    multitapEditor.inputCharacter("B")
    multitapEditor.execute(MTCommand.Enter)
    multitapEditor.inputCharacter("C")

    check("Space and newline", multitapEditor.getText(), "A B\nC")

    multitapEditor.clear()

    multitapEditor.tap(MTKey.Star)
    multitapEditor.hold(MTKey.Star)

    check("Plus symbol", multitapEditor.getText(), "+")

    // ========================================
    // 22. EVENTS
    // ========================================

    section(22, "EVENTS")

    multitapEditor.init()

    basic.pause(100)

    eventText = 0
    eventCursor = 0
    eventConfirm = 0
    eventPreview = 0

    multitapEditor.inputCharacter("A")

    basic.pause(100)

    checkBool("Text event", eventText > 0, true)
    checkBool("Cursor event", eventCursor > 0, true)
    checkBool("Confirm event", eventConfirm > 0, true)

    multitapEditor.tap(MTKey.K2)

    basic.pause(100)

    checkBool("Preview event", eventPreview > 0, true)

    multitapEditor.confirm()

    // ========================================
    // 23. MANUAL UPDATE
    // ========================================

    section(23, "MANUAL UPDATE")

    multitapEditor.init()

    multitapEditor.tap(MTKey.K2)
    multitapEditor.update()

    check("Preview preserved", multitapEditor.getPreviewText(), "a")

    multitapEditor.confirm()

    check("Confirmed text", multitapEditor.getText(), "a")

    // ========================================
    // 24. STRESS TEST ASCII
    // ========================================

    section(24, "STRESS TEST ASCII 1024")

    multitapEditor.init()

    multitapEditor.setMaxLength(1024)

    let timeStart = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.inputCharacter("X")

        if ((i + 1) % 128 == 0) {

            serial.writeLine("WRITTEN: " + (i + 1))

            basic.pause(1)
        }
    }

    let writeTime = input.runningTime() - timeStart

    checkNumber("Stress length", multitapEditor.getLength(), 1024)
    checkNumber("Stress cursor", multitapEditor.getCursor(), 1024)

    serial.writeLine("WRITE TIME: " + writeTime + " ms")

    let stressText = multitapEditor.getText()
    let errors = 0

    for (let i = 0; i < stressText.length; i++) {

        if (stressText.charAt(i) != "X") {
            errors += 1
        }
    }

    checkNumber("Character errors", errors, 0)

    timeStart = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.backspace()

        if ((i + 1) % 128 == 0) {

            serial.writeLine("DELETED: " + (i + 1))

            basic.pause(1)
        }
    }

    let deleteTime = input.runningTime() - timeStart

    checkNumber("Final length", multitapEditor.getLength(), 0)
    checkNumber("Final cursor", multitapEditor.getCursor(), 0)

    serial.writeLine("DELETE TIME: " + deleteTime + " ms")

    // ========================================
    // 25. STRESS TEST POLISH
    // ========================================

    section(25, "STRESS TEST POLISH 1024")

    multitapEditor.init()

    multitapEditor.setMaxLength(1024)

    let polishPattern = "ąćęłńóśźżĄĆĘŁŃÓŚŹŻ"

    timeStart = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.inputCharacter(
            polishPattern.charAt(i % polishPattern.length)
        )

        if ((i + 1) % 128 == 0) {

            serial.writeLine("WRITTEN: " + (i + 1))

            basic.pause(1)
        }
    }

    writeTime = input.runningTime() - timeStart

    checkNumber(
        "Polish stress length",
        multitapEditor.getLength(),
        1024
    )

    checkNumber(
        "Polish stress cursor",
        multitapEditor.getCursor(),
        1024
    )

    serial.writeLine("WRITE TIME: " + writeTime + " ms")

    stressText = multitapEditor.getText()
    errors = 0

    for (let i = 0; i < stressText.length; i++) {

        if (
            stressText.charAt(i) !=
            polishPattern.charAt(i % polishPattern.length)
        ) {
            errors += 1
        }
    }

    checkNumber("Polish character errors", errors, 0)

    timeStart = input.runningTime()

    for (let i = 0; i < 1024; i++) {

        multitapEditor.backspace()

        if ((i + 1) % 128 == 0) {

            serial.writeLine("DELETED: " + (i + 1))

            basic.pause(1)
        }
    }

    deleteTime = input.runningTime() - timeStart

    checkNumber(
        "Polish final length",
        multitapEditor.getLength(),
        0
    )

    checkNumber(
        "Polish final cursor",
        multitapEditor.getCursor(),
        0
    )

    serial.writeLine("DELETE TIME: " + deleteTime + " ms")

    // ========================================
    // FINAL REPORT
    // ========================================

    serial.writeLine("")
    serial.writeLine("==============================")
    serial.writeLine("FINAL REPORT v0.0.3")
    serial.writeLine("==============================")

    serial.writeLine("TOTAL:  " + total)
    serial.writeLine("PASSED: " + passed)
    serial.writeLine("FAILED: " + failed)

    if (failed == 0) {

        serial.writeLine("RESULT: PASS")

        basic.showIcon(IconNames.Yes)

    } else {

        serial.writeLine("RESULT: FAIL")

        basic.showIcon(IconNames.No)
    }

    serial.writeLine("==============================")
    serial.writeLine("PRESS A TO REPEAT")
    serial.writeLine("==============================")

    testRunning = false
}

// ========================================
// EVENT REGISTRATION
// ========================================

multitapEditor.onTextChanged(function () {
    eventText += 1
})

multitapEditor.onCursorMoved(function () {
    eventCursor += 1
})

multitapEditor.onCharacterConfirmed(function () {
    eventConfirm += 1
})

multitapEditor.onPreviewChanged(function () {
    eventPreview += 1
})

// ========================================
// BUTTON A
// ========================================

input.onButtonPressed(Button.A, function () {
    runTests()
})

// ========================================
// START
// ========================================

basic.pause(3000)

runTests()
