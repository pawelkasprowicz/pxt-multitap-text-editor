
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
    //% block="abc"
    Lowercase = 0,
    //% block="ABC"
    Uppercase = 1,
    //% block="123"
    Numeric = 2
}

enum MTEditMode {
    //% block="insert"
    Insert = 0,
    //% block="overwrite"
    Overwrite = 1
}

enum MTCommand {
    //% block="left"
    Left = 0,
    //% block="right"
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
    //% block="up"
    Up = 12,
    //% block="down"
    Down = 13
}

//% color=#8050A0 icon="\uf11c"
//% block="Multi-tap Text Editor"
//% groups=['Setup', 'Keyboard', 'Cursor', 'Text', 'Display', 'Events', 'Advanced']
namespace multitapEditor {

    // ========================================
    // VERSION 0.0.3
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
            "abcąć2",
            "defę3",
            "ghi4",
            "jklł5",
            "mnońó6",
            "pqrsś7",
            "tuv8",
            "wxyzźż9",
            "+-*/=()@%&",
            "#"
        ]

        initialized = true
    }

    function ensureInitialized(): void {

        if (!initialized) {
            initializeVariables()
        }

        startWorker()
    }

    // ========================================
    // POLISH UPPERCASE CONVERSION
    // ========================================

    function uppercaseCharacter(
        character: string
    ): string {

        switch (character) {

            case "ą":
                return "Ą"

            case "ć":
                return "Ć"

            case "ę":
                return "Ę"

            case "ł":
                return "Ł"

            case "ń":
                return "Ń"

            case "ó":
                return "Ó"

            case "ś":
                return "Ś"

            case "ź":
                return "Ź"

            case "ż":
                return "Ż"

            default:
                return character.toUpperCase()
        }
    }

    function uppercaseText(
        value: string
    ): string {

        let result = ""

        for (let i = 0; i < value.length; i++) {

            result += uppercaseCharacter(
                value.charAt(i)
            )
        }

        return result
    }

    // ========================================
    // INTERNAL FUNCTIONS
    // ========================================

    function limit(
        value: number,
        minimum: number,
        maximum: number
    ): number {

        return Math.max(
            minimum,
            Math.min(maximum, value)
        )
    }

    function emit(event: number): void {
        control.raiseEvent(29700, event)
    }

    function resetPending(): void {

        pendingKey = -1
        pendingIndex = 0
        pendingChar = ""
        pendingTime = 0
    }

    function resetPressed(): void {

        pressedKey = -1
        pressedTime = 0
        holdHandled = false
    }

    function updateWindow(): void {

        if (cursor < windowStart) {
            windowStart = cursor
        }

        if (cursor >= windowStart + windowWidth) {
            windowStart = cursor - windowWidth + 1
        }

        windowStart = limit(
            windowStart,
            0,
            Math.max(
                0,
                content.length - windowWidth + 1
            )
        )
    }

    function notifyText(): void {

        updateWindow()
        emit(1)
    }

    function notifyCursor(): void {

        updateWindow()
        emit(2)
    }

    function canWrite(): boolean {

        if (
            editMode == MTEditMode.Overwrite &&
            cursor < content.length
        ) {
            return true
        }

        return content.length < maxLength
    }

    function writeCharacter(
        character: string
    ): boolean {

        if (character.length == 0) {
            return false
        }

        if (!canWrite()) {
            return false
        }

        let nextPosition = cursor

        if (
            editMode == MTEditMode.Overwrite &&
            cursor < content.length
        ) {
            nextPosition = cursor + 1
        }

        content =
            content.substr(0, cursor) +
            character.charAt(0) +
            content.substr(nextPosition)

        cursor += 1

        lastConfirmed = character.charAt(0)

        notifyText()
        notifyCursor()

        emit(3)

        return true
    }

    function commitPending(): void {

        if (
            pendingKey < 0 ||
            pendingChar.length == 0
        ) {
            return
        }

        let character = pendingChar

        resetPending()

        writeCharacter(character)

        emit(4)
    }

    function charactersForKey(
        key: number
    ): string {

        if (key < 0 || key >= keyMap.length) {
            return ""
        }

        let characters = keyMap[key]

        if (inputMode == MTInputMode.Uppercase) {
            characters = uppercaseText(characters)
        }

        return characters
    }

    function shortPress(key: number): void {

        if (key < 0 || key > 11) {
            return
        }

        if (key == MTKey.Hash) {

            commitPending()

            if (inputMode == MTInputMode.Lowercase) {

                inputMode = MTInputMode.Uppercase

            } else {

                inputMode = MTInputMode.Lowercase
            }

            emit(4)

            return
        }

        if (
            inputMode == MTInputMode.Numeric &&
            key <= 9
        ) {

            commitPending()

            writeCharacter("" + key)

            return
        }

        let characters = charactersForKey(key)

        if (characters.length == 0) {
            return
        }

        if (pendingKey == key) {

            pendingIndex =
                (pendingIndex + 1) %
                characters.length

        } else {

            commitPending()

            if (!canWrite()) {
                return
            }

            pendingKey = key
            pendingIndex = 0
        }

        pendingChar =
            characters.charAt(pendingIndex)

        pendingTime = input.runningTime()

        emit(4)
    }

    function longPress(key: number): void {

        if (key >= 0 && key <= 9) {

            if (pendingKey == key) {

                resetPending()

            } else {

                commitPending()
            }

            writeCharacter("" + key)

        } else if (key == MTKey.Hash) {

            commitPending()

            if (inputMode == MTInputMode.Numeric) {

                inputMode = MTInputMode.Lowercase

            } else {

                inputMode = MTInputMode.Numeric
            }

        } else if (key == MTKey.Star) {

            commitPending()
        }

        emit(4)
    }

    function processTimers(): void {

        if (!initialized) {
            return
        }

        let now = input.runningTime()

        if (
            pressedKey >= 0 &&
            !holdHandled
        ) {

            if (now - pressedTime >= holdTime) {

                holdHandled = true

                longPress(pressedKey)
            }
        }

        if (
            pendingKey >= 0 &&
            pressedKey < 0
        ) {

            if (now - pendingTime >= confirmTime) {

                commitPending()
            }
        }
    }

    function startWorker(): void {

        if (workerStarted) {
            return
        }

        workerStarted = true

        control.inBackground(function () {

            while (true) {

                processTimers()

                basic.pause(10)
            }
        })
    }

    // ========================================
    // SETUP
    // ========================================

    //% blockId=mt_editor_init
    //% block="initialize text editor"
    //% group="Setup" weight=100
    export function init(): void {

        initializeVariables()

        startWorker()

        notifyText()
        notifyCursor()

        emit(4)
    }

    //% blockId=mt_editor_hold_time
    //% block="set long press time $milliseconds ms"
    //% milliseconds.defl=600
    //% milliseconds.min=100 milliseconds.max=5000
    //% group="Setup" weight=90
    export function setHoldTime(
        milliseconds: number
    ): void {

        ensureInitialized()

        holdTime = limit(
            milliseconds,
            100,
            5000
        )
    }

    //% blockId=mt_editor_confirm_time
    //% block="set character confirmation time $milliseconds ms"
    //% milliseconds.defl=1000
    //% milliseconds.min=100 milliseconds.max=10000
    //% group="Setup" weight=89
    export function setConfirmTime(
        milliseconds: number
    ): void {

        ensureInitialized()

        confirmTime = limit(
            milliseconds,
            100,
            10000
        )
    }

    //% blockId=mt_editor_max_length
    //% block="set maximum text length $length"
    //% length.defl=1024
    //% length.min=1 length.max=8192
    //% group="Setup" weight=88
    export function setMaxLength(
        length: number
    ): void {

        ensureInitialized()

        commitPending()

        maxLength = limit(length, 1, 8192)

        if (content.length > maxLength) {

            content = content.substr(
                0,
                maxLength
            )

            cursor = Math.min(
                cursor,
                content.length
            )

            notifyText()
            notifyCursor()
        }
    }

    //% blockId=mt_editor_input_mode
    //% block="set input mode $mode"
    //% group="Setup" weight=87
    export function setInputMode(
        mode: MTInputMode
    ): void {

        ensureInitialized()

        commitPending()

        inputMode = mode

        emit(4)
    }

    //% blockId=mt_editor_edit_mode
    //% block="set edit mode $mode"
    //% group="Setup" weight=86
    export function setEditMode(
        mode: MTEditMode
    ): void {

        ensureInitialized()

        commitPending()

        editMode = mode

        emit(4)
    }

    // ========================================
    // KEYBOARD
    // ========================================

    //% blockId=mt_editor_key_down
    //% block="key $key pressed"
    //% group="Keyboard" weight=100
    export function keyDown(key: MTKey): void {

        ensureInitialized()

        if (key < 0 || key > 11) {
            return
        }

        if (pressedKey == key) {
            return
        }

        if (pressedKey >= 0) {
            keyUp(pressedKey)
        }

        processTimers()

        if (
            pendingKey >= 0 &&
            pendingKey != key
        ) {

            commitPending()
        }

        pressedKey = key
        pressedTime = input.runningTime()
        holdHandled = false
    }

    //% blockId=mt_editor_key_up
    //% block="key $key released"
    //% group="Keyboard" weight=99
    export function keyUp(key: MTKey): void {

        ensureInitialized()

        if (pressedKey != key) {
            return
        }

        processTimers()

        let wasLong = holdHandled

        resetPressed()

        if (!wasLong) {
            shortPress(key)
        }
    }

    //% blockId=mt_editor_tap
    //% block="short press key $key"
    //% group="Keyboard" weight=98
    export function tap(key: MTKey): void {

        ensureInitialized()

        processTimers()

        shortPress(key)
    }

    //% blockId=mt_editor_hold
    //% block="long press key $key"
    //% group="Keyboard" weight=97
    export function hold(key: MTKey): void {

        ensureInitialized()

        processTimers()

        longPress(key)
    }

    //% blockId=mt_editor_character
    //% block="input character $character"
    //% character.defl="A"
    //% group="Keyboard" weight=96
    export function inputCharacter(
        character: string
    ): void {

        ensureInitialized()

        commitPending()

        writeCharacter(character)
    }

    //% blockId=mt_editor_input_text
    //% block="input text $value"
    //% value.defl="Hello"
    //% group="Keyboard" weight=95
    export function inputText(
        value: string
    ): void {

        ensureInitialized()

        commitPending()

        for (let i = 0; i < value.length; i++) {

            if (!writeCharacter(value.charAt(i))) {
                break
            }
        }
    }

    //% blockId=mt_editor_command
    //% block="execute command $command"
    //% group="Keyboard" weight=94
    export function execute(
        command: MTCommand
    ): void {

        ensureInitialized()

        switch (command) {

            case MTCommand.Left:
                moveCursor(-1)
                break

            case MTCommand.Right:
                moveCursor(1)
                break

            case MTCommand.Home:
                setCursor(0)
                break

            case MTCommand.End:
                commitPending()
                setCursor(content.length)
                break

            case MTCommand.Confirm:
                commitPending()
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
                shortPress(MTKey.Hash)
                break

            case MTCommand.ChangeEditMode:

                commitPending()

                if (editMode == MTEditMode.Insert) {

                    editMode = MTEditMode.Overwrite

                } else {

                    editMode = MTEditMode.Insert
                }

                emit(4)

                break

            case MTCommand.Clear:
                clear()
                break

            case MTCommand.Up:
                moveCursor(-windowWidth)
                break

            case MTCommand.Down:
                moveCursor(windowWidth)
                break
        }
    }

    // ========================================
    // CURSOR
    // ========================================

    //% blockId=mt_editor_move_cursor
    //% block="move cursor by $steps characters"
    //% steps.defl=1
    //% group="Cursor" weight=100
    export function moveCursor(
        steps: number
    ): void {

        ensureInitialized()

        let previousPosition = cursor

        commitPending()

        cursor = limit(
            previousPosition + steps,
            0,
            content.length
        )

        notifyCursor()
    }

    //% blockId=mt_editor_set_cursor
    //% block="set cursor position $position"
    //% position.defl=0
    //% group="Cursor" weight=99
    export function setCursor(
        position: number
    ): void {

        ensureInitialized()

        commitPending()

        cursor = limit(
            position,
            0,
            content.length
        )

        notifyCursor()
    }

    //% blockId=mt_editor_get_cursor
    //% block="cursor position"
    //% group="Cursor" weight=98
    export function getCursor(): number {

        ensureInitialized()

        return cursor
    }

    //% blockId=mt_editor_cursor_character
    //% block="character at cursor"
    //% group="Cursor" weight=97
    export function getCursorCharacter(): string {

        ensureInitialized()

        if (pendingKey >= 0) {
            return pendingChar
        }

        if (cursor >= content.length) {
            return ""
        }

        return content.charAt(cursor)
    }

    //% blockId=mt_editor_replace
    //% block="replace character at cursor with $character"
    //% character.defl="A"
    //% group="Cursor" weight=96
    export function replaceCharacter(
        character: string
    ): void {

        ensureInitialized()

        resetPending()

        if (character.length == 0) {
            return
        }

        if (cursor >= content.length) {

            if (content.length >= maxLength) {
                return
            }

            content += character.charAt(0)

        } else {

            content =
                content.substr(0, cursor) +
                character.charAt(0) +
                content.substr(cursor + 1)
        }

        notifyText()

        emit(4)
    }

    // ========================================
    // TEXT
    // ========================================

    //% blockId=mt_editor_get_text
    //% block="get text"
    //% group="Text" weight=100
    export function getText(): string {

        ensureInitialized()

        return content
    }

    //% blockId=mt_editor_set_text
    //% block="set text $value"
    //% value.defl="Hello"
    //% group="Text" weight=99
    export function setText(
        value: string
    ): void {

        ensureInitialized()

        resetPending()
        resetPressed()

        content = value.substr(0, maxLength)

        cursor = content.length

        notifyText()
        notifyCursor()

        emit(4)
    }

    //% blockId=mt_editor_append
    //% block="append text $value"
    //% value.defl="ABC"
    //% group="Text" weight=98
    export function appendText(
        value: string
    ): void {

        ensureInitialized()

        commitPending()

        cursor = content.length

        inputText(value)
    }

    //% blockId=mt_editor_clear
    //% block="clear text"
    //% group="Text" weight=97
    export function clear(): void {

        ensureInitialized()

        content = ""
        cursor = 0
        windowStart = 0
        lastConfirmed = ""

        resetPending()
        resetPressed()

        notifyText()
        notifyCursor()

        emit(4)
    }

    //% blockId=mt_editor_length
    //% block="text length"
    //% group="Text" weight=96
    export function getLength(): number {

        ensureInitialized()

        return content.length
    }

    //% blockId=mt_editor_delete
    //% block="delete character at cursor"
    //% group="Text" weight=95
    export function deleteCharacter(): void {

        ensureInitialized()

        if (pendingKey >= 0) {

            resetPending()

            emit(4)

            return
        }

        if (cursor < content.length) {

            content =
                content.substr(0, cursor) +
                content.substr(cursor + 1)

            notifyText()
        }
    }

    //% blockId=mt_editor_backspace
    //% block="delete character before cursor"
    //% group="Text" weight=94
    export function backspace(): void {

        ensureInitialized()

        if (pendingKey >= 0) {

            resetPending()

            emit(4)

            return
        }

        if (cursor > 0) {

            content =
                content.substr(0, cursor - 1) +
                content.substr(cursor)

            cursor -= 1

            notifyText()
            notifyCursor()
        }
    }

    //% blockId=mt_editor_confirm
    //% block="confirm current character"
    //% group="Text" weight=93
    export function confirm(): void {

        ensureInitialized()

        commitPending()
    }

    // ========================================
    // DISPLAY
    // ========================================

    //% blockId=mt_editor_preview
    //% block="get text with current character"
    //% group="Display" weight=100
    export function getPreviewText(): string {

        ensureInitialized()

        if (pendingKey < 0) {
            return content
        }

        let nextPosition = cursor

        if (
            editMode == MTEditMode.Overwrite &&
            cursor < content.length
        ) {

            nextPosition = cursor + 1
        }

        return content.substr(0, cursor) +
            pendingChar +
            content.substr(nextPosition)
    }

    //% blockId=mt_editor_pending
    //% block="current unconfirmed character"
    //% group="Display" weight=99
    export function getPendingCharacter(): string {

        ensureInitialized()

        return pendingChar
    }

    //% blockId=mt_editor_is_pending
    //% block="character waiting for confirmation"
    //% group="Display" weight=98
    export function isPending(): boolean {

        ensureInitialized()

        return pendingKey >= 0
    }

    //% blockId=mt_editor_window_width
    //% block="set display width $width characters"
    //% width.defl=16
    //% width.min=1 width.max=256
    //% group="Display" weight=97
    export function setWindowWidth(
        width: number
    ): void {

        ensureInitialized()

        windowWidth = limit(width, 1, 256)

        updateWindow()

        emit(4)
    }

    //% blockId=mt_editor_visible_text
    //% block="visible text"
    //% group="Display" weight=96
    export function getVisibleText(): string {

        ensureInitialized()

        updateWindow()

        return getPreviewText().substr(
            windowStart,
            windowWidth
        )
    }

    //% blockId=mt_editor_visible_cursor
    //% block="visible cursor position"
    //% group="Display" weight=95
    export function getVisibleCursor(): number {

        ensureInitialized()

        updateWindow()

        return cursor - windowStart
    }

    //% blockId=mt_editor_window_start
    //% block="visible text start position"
    //% group="Display" weight=94
    export function getWindowStart(): number {

        ensureInitialized()

        updateWindow()

        return windowStart
    }

    //% blockId=mt_editor_before_cursor
    //% block="text before cursor"
    //% group="Display" weight=93
    export function getTextBeforeCursor(): string {

        ensureInitialized()

        return getPreviewText().substr(
            0,
            cursor
        )
    }

    //% blockId=mt_editor_after_cursor
    //% block="text after cursor"
    //% group="Display" weight=92
    export function getTextAfterCursor(): string {

        ensureInitialized()

        return getPreviewText().substr(
            cursor + 1
        )
    }

    // ========================================
    // EVENTS
    // ========================================

    //% blockId=mt_editor_on_text
    //% block="on text changed"
    //% group="Events" weight=100
    export function onTextChanged(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(
            29700,
            1,
            handler
        )
    }

    //% blockId=mt_editor_on_cursor
    //% block="on cursor moved"
    //% group="Events" weight=99
    export function onCursorMoved(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(
            29700,
            2,
            handler
        )
    }

    //% blockId=mt_editor_on_confirm
    //% block="on character confirmed"
    //% group="Events" weight=98
    export function onCharacterConfirmed(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(
            29700,
            3,
            handler
        )
    }

    //% blockId=mt_editor_on_preview
    //% block="on preview changed"
    //% group="Events" weight=97
    export function onPreviewChanged(
        handler: () => void
    ): void {

        ensureInitialized()

        control.onEvent(
            29700,
            4,
            handler
        )
    }

    // ========================================
    // ADVANCED
    // ========================================

    //% blockId=mt_editor_map
    //% block="assign characters $characters to key $key"
    //% characters.defl="abcąć2"
    //% group="Advanced" weight=100
    export function setKeyCharacters(
        key: MTKey,
        characters: string
    ): void {

        ensureInitialized()

        commitPending()

        if (key >= 0 && key <= 10) {

            keyMap[key] = characters
        }
    }

    //% blockId=mt_editor_get_map
    //% block="characters assigned to key $key"
    //% group="Advanced" weight=99
    export function getKeyCharacters(
        key: MTKey
    ): string {

        ensureInitialized()

        if (key >= 0 && key < keyMap.length) {

            return keyMap[key]
        }

        return ""
    }

    //% blockId=mt_editor_get_input_mode
    //% block="current input mode"
    //% group="Advanced" weight=98
    export function getInputMode(): MTInputMode {

        ensureInitialized()

        return inputMode
    }

    //% blockId=mt_editor_get_edit_mode
    //% block="current edit mode"
    //% group="Advanced" weight=97
    export function getEditMode(): MTEditMode {

        ensureInitialized()

        return editMode
    }

    //% blockId=mt_editor_last_character
    //% block="last confirmed character"
    //% group="Advanced" weight=96
    export function getLastConfirmedCharacter(): string {

        ensureInitialized()

        return lastConfirmed
    }

    //% blockId=mt_editor_cancel
    //% block="cancel current character"
    //% group="Advanced" weight=95
    export function cancelCharacter(): void {

        ensureInitialized()

        resetPending()

        emit(4)
    }

    //% blockId=mt_editor_update
    //% block="update text editor"
    //% group="Advanced" weight=94
    export function update(): void {

        ensureInitialized()

        processTimers()
    }
}
