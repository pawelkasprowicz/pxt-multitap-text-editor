# Multi-tap Text Editor for micro:bit

![Multi-tap Text Editor](icon.png)

**Version: 0.0.5**

Universal text editor for BBC micro:bit and Microsoft MakeCode.

Supports classic mobile phone Multi-tap keyboards,
QWERTY keyboards, cursor navigation and text editing.

The library is independent of the physical keyboard
and display hardware.

English and Polish MakeCode blocks are included.

---

## Main features

- Easy Multi-tap operation
- Easy QWERTY operation
- Automatic initialization
- Standard English alphabet
- Automatic character selection
- Automatic character confirmation
- Short and long key press support
- Lowercase and uppercase letters
- Numeric input mode
- Insert and overwrite modes
- Cursor navigation
- Delete and Backspace
- Custom keyboard mapping
- Display window and scrolling
- Text and cursor events
- Configurable timing
- Configurable maximum text length
- English and Polish blocks
- No external hardware dependencies

---

## Installation

1. Open Microsoft MakeCode for micro:bit.
2. Create a new project.
3. Open Extensions.
4. Enter the following repository URL:

https://github.com/pawelkasprowicz/pxt-multitap-text-editor

5. Add the extension to your project.

---

# Easy operation

The library provides two simple functions for beginners.

No manual initialization is required.

## Multi-tap keyboard

```typescript
multitapEditor.easyMultitap("2")
```

This function processes a keyboard key and returns
the complete current text, including the character
that is currently being edited.

Supported keys:

- 0
- 1
- 2
- 3
- 4
- 5
- 6
- 7
- 8
- 9
- *
- #

### Example

```typescript
let text = ""

text = multitapEditor.easyMultitap("2")
// a

text = multitapEditor.easyMultitap("2")
// b

text = multitapEditor.easyMultitap("2")
// c

text = multitapEditor.easyMultitap("4")
// cg

text = multitapEditor.easyMultitap("4")
// ch
```

The example assumes that consecutive key presses
occur within the confirmation time.

The library automatically selects the correct
character and confirms previous characters.

There is no need to define each keyboard key
separately.

### Recommended program structure

```text
WHEN ANY KEY IS PRESSED

    DISPLAY (MULTITAP TEXT, KEY)
```

Pass the key returned by your physical keyboard
directly to the easy Multi-tap function.

---

## QWERTY keyboard

```typescript
multitapEditor.easyQwerty("A")
```

This function inserts a character or multiple
characters and returns the complete current text.

### Example

```typescript
let text = ""

text = multitapEditor.easyQwerty("H")
// H

text = multitapEditor.easyQwerty("e")
// He

text = multitapEditor.easyQwerty("llo")
// Hello

text = multitapEditor.easyQwerty(" World")
// Hello World
```

### Recommended program structure

```text
WHEN ANY CHARACTER IS RECEIVED

    DISPLAY (QWERTY TEXT, CHARACTER)
```

Both keyboard functions use the same text memory.

Multi-tap and QWERTY input can be combined.

---

# Standard Multi-tap keyboard

| Key | Characters |
|-----|------------|
| 0 | Space, 0 |
| 1 | . , ? ! : ; 1 |
| 2 | a b c 2 |
| 3 | d e f 3 |
| 4 | g h i 4 |
| 5 | j k l 5 |
| 6 | m n o 6 |
| 7 | p q r s 7 |
| 8 | t u v 8 |
| 9 | w x y z 9 |
| * | + - * / = ( ) @ % & |
| # | Change letter case |

The default keyboard uses the English alphabet.

Custom keyboard layouts can be configured
using the advanced functions.

---

# Default settings

| Parameter | Default value |
|-----------|---------------|
| Confirmation time | 1000 ms |
| Long press time | 600 ms |
| Maximum text length | 1024 characters |
| Display window width | 16 characters |
| Input mode | Lowercase |
| Edit mode | Insert |
| Cursor position | 0 |
| Initial text | Empty |

All settings can be changed using advanced functions.

---

# Block categories

The library contains 48 public functions
organized into seven categories.

1. Easy operation
2. Multi-tap keyboard
3. Text editing
4. Cursor
5. Display
6. Events
7. Advanced

---

# Complete function reference

## 1. Easy operation

| Function | Description |
|----------|-------------|
| easyMultitap(key) | Process a Multi-tap key and return preview text |
| easyQwerty(text) | Insert text and return current text |
| getText() | Return confirmed text |
| clear() | Clear all text |
| setText(text) | Replace all text |
| execute(command) | Execute an editor command |

---

## 2. Multi-tap keyboard

| Function | Description |
|----------|-------------|
| setInputMode(mode) | Select lowercase, uppercase or numeric mode |
| getInputMode() | Return current input mode |
| confirm() | Confirm the pending character |
| cancelCharacter() | Cancel the pending character |

### Input modes

```typescript
MTInputMode.Lowercase
MTInputMode.Uppercase
MTInputMode.Numeric
```

### Example

```typescript
multitapEditor.setInputMode(MTInputMode.Uppercase)

let text = multitapEditor.easyMultitap("2")
// A
```

---

## 3. Text editing

| Function | Description |
|----------|-------------|
| inputText(text) | Insert text at the cursor |
| appendText(text) | Append text at the end |
| getLength() | Return confirmed text length |
| deleteCharacter() | Delete character at the cursor |
| backspace() | Delete character before the cursor |
| replaceCharacter(character) | Replace character at the cursor |
| setEditMode(mode) | Select insert or overwrite mode |
| getEditMode() | Return current edit mode |
| getLastConfirmedCharacter() | Return last confirmed character |

### Edit modes

```typescript
MTEditMode.Insert
MTEditMode.Overwrite
```

### Insert example

```typescript
multitapEditor.setText("ABCD")
multitapEditor.setCursor(2)

multitapEditor.setEditMode(MTEditMode.Insert)

multitapEditor.easyQwerty("X")

// ABXCD
```

### Overwrite example

```typescript
multitapEditor.setText("ABCD")
multitapEditor.setCursor(2)

multitapEditor.setEditMode(MTEditMode.Overwrite)

multitapEditor.easyQwerty("X")

// ABXD
```

---

## 4. Cursor

| Function | Description |
|----------|-------------|
| moveCursor(amount) | Move cursor by a relative amount |
| setCursor(position) | Set absolute cursor position |
| getCursor() | Return cursor position |
| getCursorCharacter() | Return character at the cursor |
| getTextBeforeCursor() | Return text before the cursor |
| getTextAfterCursor() | Return text starting at the cursor |

Cursor positions start at zero.

For example:

```text
TEXT:       A B C D E
POSITION:   0 1 2 3 4
```

Position 5 represents the end of the text.

### Example

```typescript
multitapEditor.setText("ABCDE")
multitapEditor.setCursor(2)

let character = multitapEditor.getCursorCharacter()

// C
```

---

## 5. Display

| Function | Description |
|----------|-------------|
| getPreviewText() | Return text including pending character |
| getPendingCharacter() | Return pending character |
| isPending() | Check whether a character is pending |
| setWindowWidth(width) | Set visible window width |
| getVisibleText() | Return visible text |
| getVisibleCursor() | Return visible cursor position |
| getWindowStart() | Return visible window start position |

The library does not control any physical display.

It can be used with:

- Character LCD displays
- OLED displays
- TFT displays
- LED matrix displays
- Serial terminals
- External display controllers

### Display window example

```typescript
multitapEditor.setText("ABCDEFGHIJ")

multitapEditor.setWindowWidth(4)

multitapEditor.setCursor(6)

let visible = multitapEditor.getVisibleText()

// DEFG
```

### Cursor highlighting

The display controller can use:

```typescript
multitapEditor.getVisibleCursor()
```

to highlight the current character.

Possible highlighting methods:

- Inverted character
- Underline
- Rectangle
- Blinking cursor
- Different foreground color
- Different background color

The highlighting method depends on the display.

---

## 6. Events

| Function | Description |
|----------|-------------|
| onTextChanged(handler) | Confirmed text has changed |
| onCursorMoved(handler) | Cursor position has changed |
| onCharacterConfirmed(handler) | Character has been confirmed |
| onPreviewChanged(handler) | Text preview has changed |

### Example

```typescript
multitapEditor.onPreviewChanged(function () {

    serial.writeLine(
        multitapEditor.getPreviewText()
    )

})
```

The preview event can be used to refresh
an external display automatically.

---

## 7. Advanced

| Function | Description |
|----------|-------------|
| init() | Reset editor and restore default settings |
| setConfirmTime(milliseconds) | Set confirmation time |
| setHoldTime(milliseconds) | Set long press time |
| setMaxLength(length) | Set maximum text length |
| setKeyCharacters(key, characters) | Configure custom key mapping |
| getKeyCharacters(key) | Return key mapping |
| keyDown(key) | Report physical key press |
| keyUp(key) | Report physical key release |
| tap(key) | Simulate short key press |
| hold(key) | Simulate long key press |
| inputCharacter(character) | Insert a single character |
| update() | Manually update editor timers |

### Initialization

Initialization is automatic.

The following function is optional:

```typescript
multitapEditor.init()
```

It resets the text, cursor and configuration
to their default values.

### Confirmation time

```typescript
multitapEditor.setConfirmTime(1000)
```

Supported range:

```text
100 - 10000 ms
```

### Long press time

```typescript
multitapEditor.setHoldTime(600)
```

Supported range:

```text
100 - 10000 ms
```

### Maximum text length

```typescript
multitapEditor.setMaxLength(1024)
```

Configurable range:

```text
1 - 8192 characters
```

The maximum practical length depends on
available micro:bit memory and other extensions.

1024 characters have been verified on physical
micro:bit V2 hardware.

### Custom keyboard mapping

```typescript
multitapEditor.setKeyCharacters(
    MTKey.K2,
    "xyz2"
)
```

The key now cycles through:

```text
x -> y -> z -> 2 -> x
```

### Physical key press and release

```typescript
multitapEditor.keyDown(MTKey.K2)
```

```typescript
multitapEditor.keyUp(MTKey.K2)
```

These functions allow automatic detection
of short and long physical key presses.

Do not use tap() or easyMultitap() for the
same physical key event when using keyDown()
and keyUp().

### Long press simulation

```typescript
multitapEditor.hold(MTKey.K2)
```

Result:

```text
2
```

The easy Multi-tap function processes short
key presses only.

Physical long press detection requires
key press and key release information.

---

# Editor commands

The execute() function supports the following commands.

| Command | Description |
|---------|-------------|
| MTCommand.Left | Move cursor left |
| MTCommand.Right | Move cursor right |
| MTCommand.Up | Move cursor backward by window width |
| MTCommand.Down | Move cursor forward by window width |
| MTCommand.Home | Move cursor to beginning |
| MTCommand.End | Move cursor to end |
| MTCommand.Confirm | Confirm pending character |
| MTCommand.Delete | Delete character at cursor |
| MTCommand.Backspace | Delete previous character |
| MTCommand.Space | Insert space |
| MTCommand.Enter | Insert newline |
| MTCommand.ChangeCase | Change letter case |
| MTCommand.ChangeEditMode | Change edit mode |
| MTCommand.Clear | Clear text |

### Example

```typescript
multitapEditor.easyQwerty("Hello")

multitapEditor.execute(MTCommand.Backspace)

// Hell
```

---

# Confirmed text and preview text

The library distinguishes between confirmed
text and the character currently being edited.

```typescript
multitapEditor.getText()
```

Returns confirmed text only.

```typescript
multitapEditor.getPreviewText()
```

Returns confirmed text together with the
currently edited character.

```typescript
multitapEditor.easyMultitap("2")
```

Processes a key and returns preview text.

For live display updates, use preview text.

For saving or sending finished text, confirm
the pending character first:

```typescript
multitapEditor.confirm()

let finishedText = multitapEditor.getText()
```

---

# Supported hardware

The library is designed to work independently
of keyboard and display hardware.

Possible keyboard types:

- 3x4 matrix keyboard
- 4x4 matrix keyboard
- Analog keyboard
- I2C keyboard
- QWERTY keyboard
- Infrared remote control
- External serial keyboard
- Custom buttons

A separate hardware driver must provide
the received key or character.

---

# Test results

## Version 0.0.5

Tested on physical BBC micro:bit V2.

| Parameter | Result |
|-----------|--------|
| Test groups | 24 |
| Total tests | 223 |
| Passed | 223 |
| Failed | 0 |
| Result | PASS |

### Performance tests

| Operation | Time |
|-----------|------|
| QWERTY write 1024 characters | 658 ms |
| QWERTY delete 1024 characters | 325 ms |
| Multi-tap write 1024 characters | 1749 ms |
| Multi-tap delete 1024 characters | 334 ms |
| Character errors | 0 |

### Verified functionality

- Automatic initialization
- Standard keyboard mapping
- Easy Multi-tap operation
- Easy QWERTY operation
- All default Multi-tap characters
- Uppercase letters
- Invalid key handling
- Mixed keyboard input
- Automatic confirmation
- Short and long press processing
- Numeric input mode
- Cursor navigation
- Insert and overwrite
- Delete and Backspace
- Display window
- Custom keyboard mapping
- Maximum length
- Cancel and clear
- Editor commands
- Events
- Manual update
- 1024-character stress tests

Hardware-specific keyboard and display
integration tests are separate from the
editor diagnostic tests.

---

# Polish documentation

## Edytor tekstu Multi-tap

Uniwersalna biblioteka do wprowadzania
i edycji tekstu dla micro:bit.

Biblioteka obsluguje klasyczna klawiature
telefoniczna Multi-tap oraz klawiature QWERTY.

Domyslnie wykorzystywany jest alfabet angielski.

Polskie tlumaczenia blokow sa dostepne
w Microsoft MakeCode.

## Prosta obsluga

Do podstawowego dzialania wystarczy jeden blok.

### Klawiatura Multi-tap

Przekaz numer nacisnietego klawisza
do funkcji:

```typescript
multitapEditor.easyMultitap("2")
```

Funkcja automatycznie:

- Rozpoznaje klawisz.
- Wybiera odpowiednia litere.
- Zlicza kolejne nacisniecia.
- Zatwierdza poprzedni znak.
- Aktualizuje tekst.
- Zwraca caly aktualny tekst.

### Przyklad

| Klawisz | Tekst |
|---------|-------|
| 2 | a |
| 2 | b |
| 2 | c |
| 4 | cg |
| 4 | ch |

### Klawiatura QWERTY

```typescript
multitapEditor.easyQwerty("Hello")
```

Funkcja wprowadza tekst i zwraca
aktualna zawartosc edytora.

Nie trzeba inicjalizowac biblioteki.

## Ustawienia zaawansowane

Domyslne ustawienia:

- Czas zatwierdzenia: 1000 ms.
- Czas przytrzymania: 600 ms.
- Maksymalna dlugosc: 1024 znaki.
- Szerokosc okna: 16 znakow.
- Male litery.
- Tryb wstawiania.

Ustawienia mozna zmienic w kategorii
Zaawansowane.

---

# Changelog

## v0.0.5

- Added Easy operation category.
- Added easyMultitap() function.
- Added easyQwerty() function.
- Simplified keyboard integration.
- Standard English Multi-tap keyboard.
- Removed special Polish uppercase conversion.
- Moved timing settings to Advanced.
- Moved low-level keyboard functions to Advanced.
- Updated English and Polish blocks.
- Retained previous public function names.
- Updated diagnostic tests.
- 223 of 223 tests passed on micro:bit V2.

## v0.0.4

- Improved MakeCode project import compatibility.
- Moved library source to a dedicated TypeScript file.
- Updated project configuration.
- 199 of 199 diagnostic tests passed.

## v0.0.3

- Improved character handling.
- Extended diagnostic tests.
- 199 of 199 diagnostic tests passed.

## v0.0.2

- Improved automatic initialization.
- Improved internal memory initialization.
- Improved background timer operation.

## v0.0.1

- Initial library implementation.

---

# Author

Pawel Kasprowicz

# License

MIT

---

## Supported targets

* for PXT/microbit

<script src="https://makecode.com/gh-pages-embed.js"></script>
<script>
makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");
</script>