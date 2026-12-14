enum MTKey {
    //% block="0"
    K0 = 0,
    //% block="1"
    K1 = 1,
    //% block="2"
    K2 = 2,
    //% block="3"
    K3 = 3,
    //% block="4"
    K4 = 4,
    //% block="5"
    K5 = 5,
    //% block="6"
    K6 = 6,
    //% block="7"
    K7 = 7,
    //% block="8"
    K8 = 8,
    //% block="9"
    K9 = 9,
    //% block="*"
    Star = 10,
    //% block="#"
    Hash = 11
}

enum MTInputMode {
    //% block="lowercase"
    Lowercase = 0,
    //% block="uppercase"
    Uppercase = 1,
    //% block="numeric"
    Numeric = 2
}

enum MTEditMode {
    //% block="insert"
    Insert = 0,
    //% block="overwrite"
    Overwrite = 1
}

enum MTCommand {
    //% block="cursor left"
    Left = 0,
    //% block="cursor right"
    Right = 1,
    //% block="home"
    Home = 2,
    //% block="end"
    End = 3,
    //% block="confirm"
    Confirm = 4,
    //% block="delete"
    Delete = 5,
    //% block="backspace"
    Backspace = 6,
    //% block="space"
    Space = 7,
    //% block="enter"
    Enter = 8,
    //% block="change case"
    ChangeCase = 9,
    //% block="change edit mode"
    ChangeEditMode = 10,
    //% block="clear"
    Clear = 11,
    //% block="cursor up"
    Up = 12,
    //% block="cursor down"
    Down = 13
}

//% color=#8844AA
//% icon="\uf11c"
//% weight=85
//% block="Multi-tap Text Editor"
//% groups='["Easy operation","Multi-tap keyboard","Text editing","Cursor","Display","Events","Advanced"]'
namespace multitapEditor {

    // ========================================
    // MULTITAP TEXT EDITOR
    // VERSION 0.0.5
    // ========================================

    let initialized: boolean
    let workerStarted: boolean

    let content: string
    let cursor: number

    let inputMode: MTInputMode
    let editMode: MTEditMode

    let holdTime: number
    let confirmTime: number
    let maxLength: number

    let pendingKey: number
    let pendingIndex: number
    let pendingChar: string
    let pendingTime: number

    let pressedKey: number
    let pressedTime: number
    let holdHandled: boolean

    let windowWidth: number
    let windowStart: number

    let lastConfirmed: string

    let keyMap: string[]

    // ========================================
    // INITIALIZATION
    // ========================================

    function initializeVariables(): void {

        content = ""
        cursor = 0

        inputMode = MTInputMode.Lowercase
        editMode = MTEditMode.Insert

        holdTime = 600
        confirmTime = 1000
        maxLength = 1024

        pendingKey = -1
        pendingIndex = 0
        pendingChar = ""
        pendingTime = 0

        pressedKey = -1
        pressedTime = 0
        holdHandled = false

        windowWidth = 16
        windowStart = 0

        lastConfirmed = ""

        keyMap = [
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

        initialized = true
    }

    function startWorker(): void {

        if (workerStarted) {
            return
        }

        workerStarted = true

        control.inBackground(function () {

            while (true) {

                if (initialized) {
                    processTimers()
                }

                basic.pause(10)
            }
        })
    }

    function ensureInitialized(): void {

        if (!initialized) {
            initializeVariables()
        }

        startWorker()
    }

    // ========================================
    // EVENTS
    // ========================================

    function emitTextChanged(): void {
        control.raiseEvent(29700, 1)
    }

    function emitCursorMoved(): void {
        control.raiseEvent(29700, 2)
    }

    function emitCharacterConfirmed(): void {
        control.raiseEvent(29700, 3)
    }

    function emitPreviewChanged(): void {
        control.raiseEvent(29700, 4)
    }

    // ========================================
    // INTERNAL FUNCTIONS
    // ========================================

    function validKey(key: number): boolean {
        return key >= 0 && key <= 11
    }

    function clampCursor(position: number): number {

        position = Math.floor(position)

        if (position < 0) {
            position = 0
        }

        if (position > content.length) {
            position = content.length
        }

        return position
    }

    function uppercaseCharacter(character: string): string {

        if (character.length == 0) {
            return ""
        }

        let code = character.charCodeAt(0)

        if (code >= 97 && code <= 122) {
            return String.fromCharCode(code - 32)
        }

        return character
    }

    function uppercaseText(text: string): string {

        let result = ""

        for (let i = 0; i < text.length; i++) {
            result += uppercaseCharacter(text.charAt(i))
        }

        return result
    }

    function charactersForKey(key: number): string {

        if (!validKey(key)) {
            return ""
        }

        let characters = keyMap[key]

        if (inputMode == MTInputMode.Uppercase) {
            characters = uppercaseText(characters)
        }

        return characters
    }

    function stringToKey(key: string): number {

        if (key == "0") return 0
        if (key == "1") return 1
        if (key == "2") return 2
        if (key == "3") return 3
        if (key == "4") return 4
        if (key == "5") return 5
        if (key == "6") return 6
        if (key == "7") return 7
        if (key == "8") return 8
        if (key == "9") return 9
        if (key == "*") return 10
        if (key == "#") return 11

        return -1
    }

    function resetPending(): void {

        pendingKey = -1
        pendingIndex = 0
        pendingChar = ""
        pendingTime = 0
    }

    function previewInternal(): string {

        if (pendingKey < 0) {
            return content
        }

        if (editMode == MTEditMode.Overwrite &&
            cursor < content.length) {

            return content.substr(0, cursor) +
                pendingChar +
                content.substr(cursor + 1)
        }

        if (content.length >= maxLength) {
            return content
        }

        return content.substr(0, cursor) +
            pendingChar +
            content.substr(cursor)
    }

    function updateWindow(): void {

        let length = previewInternal().length

        if (windowWidth < 1) {
            windowWidth = 1
        }

        if (cursor < windowStart) {
            windowStart = cursor
        }

        if (cursor >= windowStart + windowWidth) {
            windowStart = cursor - windowWidth + 1
        }

        let maximumStart = length - windowWidth + 1

        if (maximumStart < 0) {
            maximumStart = 0
        }

        if (windowStart > maximumStart) {
            windowStart = maximumStart
        }

        if (windowStart < 0) {
            windowStart = 0
        }
    }

    function canWriteCharacter(): boolean {

        if (editMode == MTEditMode.Overwrite &&
            cursor < content.length) {

            return true
        }

        return content.length < maxLength
    }

    function writeCharacter(character: string): boolean {

        if (character.length == 0) {
            return false
        }

        character = character.charAt(0)

        if (!canWriteCharacter()) {
            return false
        }

        if (editMode == MTEditMode.Overwrite &&
            cursor < content.length) {

            content =
                content.substr(0, cursor) +
                character +
                content.substr(cursor + 1)

        } else {

            content =
                content.substr(0, cursor) +
                character +
                content.substr(cursor)
        }

        cursor += 1

        lastConfirmed = character

        updateWindow()

        emitTextChanged()
        emitCursorMoved()
        emitCharacterConfirmed()
        emitPreviewChanged()

        return true
    }

    function commitPending(): void {

        if (pendingKey < 0) {
            return
        }

        let character = pendingChar

        resetPending()

        if (!writeCharacter(character)) {
            updateWindow()
            emitPreviewChanged()
        }
    }

    function cancelPendingInternal(): void {

        if (pendingKey < 0) {
            return
        }

        resetPending()

        updateWindow()
        emitPreviewChanged()
    }

    function changeCaseInternal(): void {

        commitPending()

        if (inputMode == MTInputMode.Lowercase) {

            inputMode = MTInputMode.Uppercase

        } else {

            inputMode = MTInputMode.Lowercase
        }

        emitPreviewChanged()
    }

    function shortPress(key: number): void {

        if (!validKey(key)) {
            return
        }

        if (key == MTKey.Hash) {

            changeCaseInternal()
            return
        }

        if (inputMode == MTInputMode.Numeric &&
            key >= 0 && key <= 9) {

            commitPending()

            writeCharacter("" + key)

            return
        }

        let characters = charactersForKey(key)

        if (characters.length == 0) {
            return
        }

        if (pendingKey == key) {

            pendingIndex += 1

            if (pendingIndex >= characters.length) {
                pendingIndex = 0
            }

            pendingChar = characters.charAt(pendingIndex)
            pendingTime = input.runningTime()

        } else {

            commitPending()

            if (!canWriteCharacter()) {
                return
            }

            pendingKey = key
            pendingIndex = 0
            pendingChar = characters.charAt(0)
            pendingTime = input.runningTime()
        }

        updateWindow()

        emitPreviewChanged()
    }

    function longPress(key: number): void {

        if (!validKey(key)) {
            return
        }

        if (key >= 0 && key <= 9) {

            if (pendingKey == key) {
                resetPending()
            } else {
                commitPending()
            }

            writeCharacter("" + key)

            return
        }

        if (key == MTKey.Star) {

            commitPending()
            return
        }

        if (key == MTKey.Hash) {

            commitPending()

            if (inputMode == MTInputMode.Numeric) {

                inputMode = MTInputMode.Lowercase

            } else {

                inputMode = MTInputMode.Numeric
            }

            emitPreviewChanged()
        }
    }

    function processTimers(): void {

        let now = input.runningTime()

        if (pressedKey >= 0 &&
            !holdHandled &&
            now - pressedTime >= holdTime) {

            holdHandled = true

            longPress(pressedKey)
        }

        if (pendingKey >= 0 &&
            pressedKey < 0 &&
            now - pendingTime >= confirmTime) {

            commitPending()
        }
    }

    // ========================================
    // EASY OPERATION
    // ========================================

    /**
     * Processes any multitap key and returns
     * the complete current text with preview.
     */
    //% blockId=mt_easy_multitap
    //% block="Multi-tap text key %key"
    //% key.defl="2"
    //% group="Easy operation"
    //% weight=100
    export function easyMultitap(key: string): string {

        ensureInitialized()

        processTimers()

        let number = stringToKey(key)

        if (number >= 0) {
            shortPress(number)
        }

        return previewInternal()
    }

    /**
     * Inserts a character or text and returns
     * the complete current text.
     */
    //% blockId=mt_easy_qwerty
    //% block="QWERTY text input %text"
    //% text.defl="A"
    //% group="Easy operation"
    //% weight=99
    export function easyQwerty(text: string): string {

        ensureInitialized()

        inputText(text)

        return previewInternal()
    }

    /**
     * Returns the confirmed text.
     */
    //% block="get text"
    //% group="Easy operation"
    //% weight=98
    export function getText(): string {

        ensureInitialized()

        processTimers()

        return content
    }

    /**
     * Clears all text.
     */
    //% block="clear text"
    //% group="Easy operation"
    //% weight=97
    export function clear(): void {

        ensureInitialized()

        content = ""
        cursor = 0
        windowStart = 0
        lastConfirmed = ""

        resetPending()

        pressedKey = -1
        pressedTime = 0
        holdHandled = false

        emitTextChanged()
        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Replaces the complete text.
     */
    //% block="set text %text"
    //% text.defl="Hello"
    //% group="Easy operation"
    //% weight=96
    export function setText(text: string): void {

        ensureInitialized()

        resetPending()

        pressedKey = -1
        pressedTime = 0
        holdHandled = false

        if (text.length > maxLength) {
            text = text.substr(0, maxLength)
        }

        content = text

        cursor = content.length

        lastConfirmed = ""

        updateWindow()

        emitTextChanged()
        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Executes an editor command.
     */
    //% block="execute command %command"
    //% group="Easy operation"
    //% weight=95
    export function execute(command: MTCommand): void {

        ensureInitialized()

        switch (command) {

            case MTCommand.Left:
                moveCursor(-1)
                break

            case MTCommand.Right:
                moveCursor(1)
                break

            case MTCommand.Up:
                moveCursor(-windowWidth)
                break

            case MTCommand.Down:
                moveCursor(windowWidth)
                break

            case MTCommand.Home:
                setCursor(0)
                break

            case MTCommand.End:
                confirm()
                setCursor(content.length)
                break

            case MTCommand.Confirm:
                confirm()
                break

            case MTCommand.Delete:
                deleteCharacter()
                break

            case MTCommand.Backspace:
                backspace()
                break

            case MTCommand.Space:
                inputCharacter(" ")
                break

            case MTCommand.Enter:
                inputCharacter("\n")
                break

            case MTCommand.ChangeCase:
                changeCaseInternal()
                break

            case MTCommand.ChangeEditMode:

                if (editMode == MTEditMode.Insert) {

                    setEditMode(MTEditMode.Overwrite)

                } else {

                    setEditMode(MTEditMode.Insert)
                }

                break

            case MTCommand.Clear:
                clear()
                break
        }
    }

    // ========================================
    // MULTITAP KEYBOARD
    // ========================================

    /**
     * Selects lowercase, uppercase or numeric mode.
     */
    //% block="set input mode %mode"
    //% group="Multi-tap keyboard"
    //% weight=90
    export function setInputMode(mode: MTInputMode): void {

        ensureInitialized()

        commitPending()

        inputMode = mode

        emitPreviewChanged()
    }

    /**
     * Returns the current input mode.
     */
    //% block="get input mode"
    //% group="Multi-tap keyboard"
    //% weight=89
    export function getInputMode(): MTInputMode {

        ensureInitialized()

        return inputMode
    }

    /**
     * Confirms the current pending character.
     */
    //% block="confirm character"
    //% group="Multi-tap keyboard"
    //% weight=88
    export function confirm(): void {

        ensureInitialized()

        commitPending()
    }

    /**
     * Cancels the pending character.
     */
    //% block="cancel character"
    //% group="Multi-tap keyboard"
    //% weight=87
    export function cancelCharacter(): void {

        ensureInitialized()

        cancelPendingInternal()
    }

    // ========================================
    // TEXT EDITING
    // ========================================

    /**
     * Inserts text at the cursor.
     */
    //% block="input text %text"
    //% text.defl="Hello"
    //% group="Text editing"
    //% weight=90
    export function inputText(text: string): void {

        ensureInitialized()

        commitPending()

        for (let i = 0; i < text.length; i++) {

            if (!writeCharacter(text.charAt(i))) {
                break
            }
        }
    }

    /**
     * Appends text at the end.
     */
    //% block="append text %text"
    //% text.defl="Hello"
    //% group="Text editing"
    //% weight=89
    export function appendText(text: string): void {

        ensureInitialized()

        commitPending()

        cursor = content.length

        updateWindow()

        emitCursorMoved()
        emitPreviewChanged()

        inputText(text)
    }

    /**
     * Returns the confirmed text length.
     */
    //% block="get text length"
    //% group="Text editing"
    //% weight=88
    export function getLength(): number {

        ensureInitialized()

        processTimers()

        return content.length
    }

    /**
     * Deletes the character at the cursor.
     */
    //% block="delete character"
    //% group="Text editing"
    //% weight=87
    export function deleteCharacter(): void {

        ensureInitialized()

        if (pendingKey >= 0) {

            cancelPendingInternal()
            return
        }

        if (cursor >= content.length) {
            return
        }

        content =
            content.substr(0, cursor) +
            content.substr(cursor + 1)

        updateWindow()

        emitTextChanged()
        emitPreviewChanged()
    }

    /**
     * Deletes the character before the cursor.
     */
    //% block="backspace"
    //% group="Text editing"
    //% weight=86
    export function backspace(): void {

        ensureInitialized()

        if (pendingKey >= 0) {

            cancelPendingInternal()
            return
        }

        if (cursor <= 0) {
            return
        }

        content =
            content.substr(0, cursor - 1) +
            content.substr(cursor)

        cursor -= 1

        updateWindow()

        emitTextChanged()
        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Replaces the character at the cursor.
     */
    //% block="replace character with %character"
    //% character.defl="A"
    //% group="Text editing"
    //% weight=85
    export function replaceCharacter(character: string): void {

        ensureInitialized()

        if (character.length == 0) {
            return
        }

        cancelPendingInternal()

        character = character.charAt(0)

        if (cursor < content.length) {

            content =
                content.substr(0, cursor) +
                character +
                content.substr(cursor + 1)

        } else {

            if (content.length >= maxLength) {
                return
            }

            content += character
        }

        updateWindow()

        emitTextChanged()
        emitPreviewChanged()
    }

    /**
     * Selects insert or overwrite mode.
     */
    //% block="set edit mode %mode"
    //% group="Text editing"
    //% weight=84
    export function setEditMode(mode: MTEditMode): void {

        ensureInitialized()

        commitPending()

        editMode = mode

        emitPreviewChanged()
    }

    /**
     * Returns the current edit mode.
     */
    //% block="get edit mode"
    //% group="Text editing"
    //% weight=83
    export function getEditMode(): MTEditMode {

        ensureInitialized()

        return editMode
    }

    /**
     * Returns the last confirmed character.
     */
    //% block="get last confirmed character"
    //% group="Text editing"
    //% weight=82
    export function getLastConfirmedCharacter(): string {

        ensureInitialized()

        return lastConfirmed
    }

    // ========================================
    // CURSOR
    // ========================================

    /**
     * Moves the cursor by a relative amount.
     */
    //% block="move cursor by %amount"
    //% amount.defl=1
    //% group="Cursor"
    //% weight=90
    export function moveCursor(amount: number): void {

        ensureInitialized()

        let previousPosition = cursor

        commitPending()

        cursor = clampCursor(previousPosition + amount)

        updateWindow()

        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Sets the absolute cursor position.
     */
    //% block="set cursor position %position"
    //% position.defl=0
    //% group="Cursor"
    //% weight=89
    export function setCursor(position: number): void {

        ensureInitialized()

        commitPending()

        cursor = clampCursor(position)

        updateWindow()

        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Returns the cursor position.
     */
    //% block="get cursor position"
    //% group="Cursor"
    //% weight=88
    export function getCursor(): number {

        ensureInitialized()

        processTimers()

        return cursor
    }

    /**
     * Returns the character at the cursor.
     */
    //% block="get cursor character"
    //% group="Cursor"
    //% weight=87
    export function getCursorCharacter(): string {

        ensureInitialized()

        processTimers()

        if (pendingKey >= 0) {
            return pendingChar
        }

        if (cursor >= content.length) {
            return ""
        }

        return content.charAt(cursor)
    }

    /**
     * Returns text before the cursor.
     */
    //% block="get text before cursor"
    //% group="Cursor"
    //% weight=86
    export function getTextBeforeCursor(): string {

        ensureInitialized()

        processTimers()

        return previewInternal().substr(0, cursor)
    }

    /**
     * Returns text starting at the cursor.
     */
    //% block="get text after cursor"
    //% group="Cursor"
    //% weight=85
    export function getTextAfterCursor(): string {

        ensureInitialized()

        processTimers()

        return previewInternal().substr(cursor)
    }

    // ========================================
    // DISPLAY
    // ========================================

    /**
     * Returns text including the pending character.
     */
    //% block="get preview text"
    //% group="Display"
    //% weight=90
    export function getPreviewText(): string {

        ensureInitialized()

        processTimers()

        return previewInternal()
    }

    /**
     * Returns the pending character.
     */
    //% block="get pending character"
    //% group="Display"
    //% weight=89
    export function getPendingCharacter(): string {

        ensureInitialized()

        processTimers()

        return pendingChar
    }

    /**
     * Checks whether a character is pending.
     */
    //% block="is character pending"
    //% group="Display"
    //% weight=88
    export function isPending(): boolean {

        ensureInitialized()

        processTimers()

        return pendingKey >= 0
    }

    /**
     * Sets the visible text window width.
     */
    //% block="set window width %width characters"
    //% width.defl=16
    //% width.min=1 width.max=256
    //% group="Display"
    //% weight=87
    export function setWindowWidth(width: number): void {

        ensureInitialized()

        width = Math.floor(width)

        if (width < 1) {
            width = 1
        }

        if (width > 256) {
            width = 256
        }

        windowWidth = width

        updateWindow()

        emitPreviewChanged()
    }

    /**
     * Returns the visible part of the text.
     */
    //% block="get visible text"
    //% group="Display"
    //% weight=86
    export function getVisibleText(): string {

        ensureInitialized()

        processTimers()

        updateWindow()

        return previewInternal().substr(
            windowStart,
            windowWidth
        )
    }

    /**
     * Returns the cursor position in the window.
     */
    //% block="get visible cursor"
    //% group="Display"
    //% weight=85
    export function getVisibleCursor(): number {

        ensureInitialized()

        processTimers()

        updateWindow()

        return cursor - windowStart
    }

    /**
     * Returns the start position of the window.
     */
    //% block="get window start"
    //% group="Display"
    //% weight=84
    export function getWindowStart(): number {

        ensureInitialized()

        processTimers()

        updateWindow()

        return windowStart
    }

    // ========================================
    // PUBLIC EVENTS
    // ========================================

    /**
     * Runs when confirmed text changes.
     */
    //% block="on text changed"
    //% group="Events"
    //% weight=90
    export function onTextChanged(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(29700, 1, handler)
    }

    /**
     * Runs when the cursor moves.
     */
    //% block="on cursor moved"
    //% group="Events"
    //% weight=89
    export function onCursorMoved(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(29700, 2, handler)
    }

    /**
     * Runs when a character is confirmed.
     */
    //% block="on character confirmed"
    //% group="Events"
    //% weight=88
    export function onCharacterConfirmed(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(29700, 3, handler)
    }

    /**
     * Runs when the text preview changes.
     */
    //% block="on preview changed"
    //% group="Events"
    //% weight=87
    export function onPreviewChanged(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(29700, 4, handler)
    }

    // ========================================
    // ADVANCED SETTINGS
    // ========================================

    /**
     * Resets the editor and all settings.
     */
    //% block="initialize text editor"
    //% group="Advanced"
    //% weight=100
    export function init(): void {

        initializeVariables()

        startWorker()

        emitTextChanged()
        emitCursorMoved()
        emitPreviewChanged()
    }

    /**
     * Sets the automatic confirmation time.
     */
    //% block="set confirmation time %milliseconds ms"
    //% milliseconds.defl=1000
    //% milliseconds.min=100
    //% milliseconds.max=10000
    //% group="Advanced"
    //% weight=99
    export function setConfirmTime(
        milliseconds: number
    ): void {

        ensureInitialized()

        if (milliseconds < 100) {
            milliseconds = 100
        }

        if (milliseconds > 10000) {
            milliseconds = 10000
        }

        confirmTime = Math.floor(milliseconds)
    }

    /**
     * Sets the long press time.
     */
    //% block="set hold time %milliseconds ms"
    //% milliseconds.defl=600
    //% milliseconds.min=100
    //% milliseconds.max=10000
    //% group="Advanced"
    //% weight=98
    export function setHoldTime(
        milliseconds: number
    ): void {

        ensureInitialized()

        if (milliseconds < 100) {
            milliseconds = 100
        }

        if (milliseconds > 10000) {
            milliseconds = 10000
        }

        holdTime = Math.floor(milliseconds)
    }

    /**
     * Sets the maximum text length.
     */
    //% block="set maximum text length %length"
    //% length.defl=1024
    //% length.min=1 length.max=8192
    //% group="Advanced"
    //% weight=97
    export function setMaxLength(length: number): void {

        ensureInitialized()

        commitPending()

        length = Math.floor(length)

        if (length < 1) {
            length = 1
        }

        if (length > 8192) {
            length = 8192
        }

        maxLength = length

        if (content.length > maxLength) {

            content = content.substr(0, maxLength)

            cursor = clampCursor(cursor)

            updateWindow()

            emitTextChanged()
            emitCursorMoved()
            emitPreviewChanged()
        }
    }

    /**
     * Changes the characters assigned to a key.
     */
    //% block="set key %key characters %characters"
    //% characters.defl="abc2"
    //% group="Advanced"
    //% weight=96
    export function setKeyCharacters(
        key: MTKey,
        characters: string
    ): void {

        ensureInitialized()

        if (!validKey(key)) {
            return
        }

        if (characters.length == 0) {
            return
        }

        commitPending()

        keyMap[key] = characters
    }

    /**
     * Returns the characters assigned to a key.
     */
    //% block="get key %key characters"
    //% group="Advanced"
    //% weight=95
    export function getKeyCharacters(
        key: MTKey
    ): string {

        ensureInitialized()

        if (!validKey(key)) {
            return ""
        }

        return keyMap[key]
    }

    // ========================================
    // ADVANCED KEYBOARD CONTROL
    // ========================================

    /**
     * Reports that a physical key was pressed.
     */
    //% block="key down %key"
    //% group="Advanced"
    //% weight=90
    export function keyDown(key: MTKey): void {

        ensureInitialized()

        if (!validKey(key)) {
            return
        }

        if (pressedKey == key) {
            return
        }

        if (pressedKey >= 0) {
            keyUp(pressedKey)
        }

        processTimers()

        if (pendingKey >= 0 &&
            pendingKey != key) {

            commitPending()
        }

        pressedKey = key

        pressedTime = input.runningTime()

        holdHandled = false
    }

    /**
     * Reports that a physical key was released.
     */
    //% block="key up %key"
    //% group="Advanced"
    //% weight=89
    export function keyUp(key: MTKey): void {

        ensureInitialized()

        if (pressedKey != key) {
            return
        }

        processTimers()

        let wasHeld = holdHandled

        pressedKey = -1
        pressedTime = 0
        holdHandled = false

        if (!wasHeld) {
            shortPress(key)
        }
    }

    /**
     * Simulates a short key press.
     */
    //% block="short press key %key"
    //% group="Advanced"
    //% weight=88
    export function tap(key: MTKey): void {

        ensureInitialized()

        processTimers()

        shortPress(key)
    }

    /**
     * Simulates a long key press.
     */
    //% block="long press key %key"
    //% group="Advanced"
    //% weight=87
    export function hold(key: MTKey): void {

        ensureInitialized()

        processTimers()

        longPress(key)
    }

    /**
     * Inserts a single character.
     */
    //% block="input character %character"
    //% character.defl="A"
    //% group="Advanced"
    //% weight=86
    export function inputCharacter(
        character: string
    ): void {

        ensureInitialized()

        commitPending()

        if (character.length > 0) {
            writeCharacter(character.charAt(0))
        }
    }

    /**
     * Manually updates the editor timers.
     */
    //% block="update text editor"
    //% group="Advanced"
    //% weight=80
    export function update(): void {

        ensureInitialized()

        processTimers()

        updateWindow()
    }
}