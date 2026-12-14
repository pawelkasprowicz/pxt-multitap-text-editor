
# Multi-tap Text Editor for micro:bit

![Multi-tap Text Editor](icon.png)

**Version 0.0.3**

Universal text editor for BBC micro:bit and Microsoft MakeCode.

Supports traditional Nokia-style multi-tap keypads,
full QWERTY keyboards and custom input devices.

The library is independent of keyboard and display hardware.

---

# English

## Features

- Nokia-style multi-tap text input
- Direct QWERTY keyboard input
- Support for numeric and custom keyboards
- Short and long key presses
- Automatic character confirmation
- Lowercase, uppercase and numeric modes
- Full Polish character support
- Custom character mapping
- Cursor navigation
- Insert and overwrite modes
- Character replacement
- Delete and Backspace
- Home and End commands
- Display window scrolling
- Pending character preview
- Configurable text length
- Configurable timing
- Text and cursor events
- MakeCode Blocks, JavaScript and Python
- English and Polish block translations

## Default settings

| Parameter | Default |
|---|---:|
| Long press time | 600 ms |
| Character confirmation | 1000 ms |
| Maximum text length | 1024 |
| Display window width | 16 |
| Input mode | Lowercase |
| Edit mode | Insert |
| Timer interval | 10 ms |

The configurable text length limit is 8192 characters.
Operation with 1024 characters has been tested on micro:bit V2.

## Default keypad mapping

| Key | Characters |
|---|---|
| 1 | . , ? ! : ; 1 |
| 2 | a b c ą ć 2 |
| 3 | d e f ę 3 |
| 4 | g h i 4 |
| 5 | j k l ł 5 |
| 6 | m n o ń ó 6 |
| 7 | p q r s ś 7 |
| 8 | t u v 8 |
| 9 | w x y z ź ż 9 |
| 0 | Space 0 |
| * | + - * / = ( ) @ % & |
| # | Change input mode |

Long press on a numeric key enters its digit.

Short press on # changes letter case.

Long press on # switches numeric mode.

Long press on * confirms the pending character.

## Multi-tap example

```typescript
multitapEditor.init()

multitapEditor.tap(MTKey.K2)
multitapEditor.tap(MTKey.K2)
multitapEditor.confirm()

serial.writeLine(multitapEditor.getText())
```

Result:

```text
b
```

## Direct keyboard example

Multi-tap is optional.

A QWERTY keyboard can send characters directly
to the text editor.

```typescript
multitapEditor.init()

multitapEditor.inputCharacter("H")
multitapEditor.inputCharacter("e")
multitapEditor.inputCharacter("l")
multitapEditor.inputCharacter("l")
multitapEditor.inputCharacter("o")

serial.writeLine(multitapEditor.getText())
```

Result:

```text
Hello
```

Direct keyboard input does not require automatic
character confirmation or multi-tap processing.

## MakeCode Python example

```python
multitapEditor.init()

multitapEditor.input_text("Hello")

multitapEditor.set_cursor(1)

multitapEditor.replace_character("a")

serial.write_line(multitapEditor.get_text())
```

Result:

```text
Hallo
```

## Cursor navigation

```typescript
multitapEditor.moveCursor(-1)
multitapEditor.moveCursor(1)

multitapEditor.execute(MTCommand.Home)
multitapEditor.execute(MTCommand.End)
```

Cursor positions are zero-based.

## Insert and overwrite

```typescript
multitapEditor.setEditMode(MTEditMode.Insert)

multitapEditor.setEditMode(MTEditMode.Overwrite)
```

## Display integration

The library does not control any specific display.

It provides text, cursor position and visible
window information.

The application can display the cursor using:

- Inverted character
- Underline
- Rectangle
- Blinking character
- Custom cursor graphics

```typescript
multitapEditor.setWindowWidth(16)

let text = multitapEditor.getVisibleText()

let cursor = multitapEditor.getVisibleCursor()
```

## Custom keypad mapping

```typescript
multitapEditor.setKeyCharacters(
    MTKey.K2,
    "abcąć2"
)
```

## Events

```typescript
multitapEditor.onTextChanged(function () {
    serial.writeLine(multitapEditor.getText())
})

multitapEditor.onCursorMoved(function () {
    serial.writeNumber(multitapEditor.getCursor())
})

multitapEditor.onPreviewChanged(function () {
    serial.writeLine(multitapEditor.getPreviewText())
})

multitapEditor.onCharacterConfirmed(function () {
    serial.writeLine(
        multitapEditor.getLastConfirmedCharacter()
    )
})
```

## API reference

### Setup

- init()
- setHoldTime(milliseconds)
- setConfirmTime(milliseconds)
- setMaxLength(length)
- setInputMode(mode)
- setEditMode(mode)

### Keyboard

- keyDown(key)
- keyUp(key)
- tap(key)
- hold(key)
- inputCharacter(character)
- inputText(value)
- execute(command)

### Cursor

- moveCursor(steps)
- setCursor(position)
- getCursor()
- getCursorCharacter()
- replaceCharacter(character)

### Text

- getText()
- setText(value)
- appendText(value)
- clear()
- getLength()
- deleteCharacter()
- backspace()
- confirm()

### Display

- getPreviewText()
- getPendingCharacter()
- isPending()
- setWindowWidth(width)
- getVisibleText()
- getVisibleCursor()
- getWindowStart()
- getTextBeforeCursor()
- getTextAfterCursor()

### Events

- onTextChanged(handler)
- onCursorMoved(handler)
- onCharacterConfirmed(handler)
- onPreviewChanged(handler)

### Advanced

- setKeyCharacters(key, characters)
- getKeyCharacters(key)
- getInputMode()
- getEditMode()
- getLastConfirmedCharacter()
- cancelCharacter()
- update()

## Hardware compatibility

The library can be integrated with:

- Numeric 3x4 keypads
- Matrix 4x4 keypads
- I2C QWERTY keyboards
- External keyboard controllers
- Rotary encoders
- Joysticks
- Custom buttons
- OLED displays
- LCD character displays
- TFT displays
- LED matrix displays

Separate hardware drivers may be required.

## Hardware test results

Tested on BBC micro:bit V2.

Library version: 0.0.3

| Parameter | Result |
|---|---:|
| Test groups | 25 |
| Total tests | 199 |
| Passed | 199 |
| Failed | 0 |
| Success rate | 100% |

### Performance

| Operation | Time |
|---|---:|
| Write 1024 ASCII characters | 645 ms |
| Delete 1024 ASCII characters | 344 ms |
| Write 1024 Polish characters | 697 ms |
| Delete 1024 Polish characters | 357 ms |
| Character errors | 0 |

All lowercase and uppercase Polish letters passed
the multi-tap and direct input tests.

---

# Polski

## Uniwersalny edytor tekstu dla micro:bit

Biblioteka umożliwia wprowadzanie i edycję tekstu
za pomocą klawiatur numerycznych, tekstowych
oraz innych urządzeń wejściowych.

Mechanizm Multi-tap działa podobnie jak w starszych
telefonach komórkowych Nokia.

Korzystanie z Multi-tap nie jest obowiązkowe.

Biblioteka może pracować jako samodzielny edytor
tekstu z pełną klawiaturą QWERTY.

## Funkcje

- Wprowadzanie tekstu metodą Multi-tap
- Bezpośrednie wprowadzanie tekstu
- Obsługa klawiatur QWERTY
- Obsługa klawiatur numerycznych
- Krótkie i długie naciśnięcia
- Automatyczne zatwierdzanie znaków
- Małe i wielkie litery
- Tryb numeryczny
- Wszystkie polskie znaki
- Własne przypisania znaków do klawiszy
- Przesuwanie kursora
- Wstawianie znaków
- Nadpisywanie znaków
- Zamiana znaków
- Usuwanie znaków
- Przewijanie tekstu
- Podgląd edytowanego znaku
- Zdarzenia programowe
- Regulacja parametrów czasowych
- Regulacja maksymalnej długości tekstu
- Polskie i angielskie bloki MakeCode

## Polskie znaki

Małe litery:

```text
ą ć ę ł ń ó ś ź ż
```

Wielkie litery:

```text
Ą Ć Ę Ł Ń Ó Ś Ź Ż
```

Wszystkie polskie znaki są obsługiwane zarówno
przez Multi-tap, jak i bezpośrednie wprowadzanie tekstu.

## Parametry domyślne

| Parametr | Wartość |
|---|---:|
| Długie naciśnięcie | 600 ms |
| Zatwierdzenie znaku | 1000 ms |
| Maksymalna długość tekstu | 1024 |
| Szerokość okna | 16 |
| Tryb wprowadzania | Małe litery |
| Tryb edycji | Wstawianie |

Maksymalny konfigurowalny limit wynosi 8192 znaków.

Praca z 1024 znakami została potwierdzona
testami na fizycznym micro:bit V2.

## Klawiatura tekstowa

W przypadku pełnej klawiatury tekstowej nie trzeba
korzystać z mechanizmu Multi-tap.

Odebrane znaki można przekazywać bezpośrednio
do edytora.

```typescript
multitapEditor.init()

multitapEditor.inputCharacter("W")
multitapEditor.inputCharacter("i")
multitapEditor.inputCharacter("t")
multitapEditor.inputCharacter("a")
multitapEditor.inputCharacter("j")
```

Można również wprowadzać całe słowa lub zdania.

```typescript
multitapEditor.inputText("Zażółć gęślą jaźń")
```

## Obsługa kursora

```typescript
multitapEditor.moveCursor(-1)
multitapEditor.moveCursor(1)
```

Zmiana znaku znajdującego się pod kursorem:

```typescript
multitapEditor.replaceCharacter("A")
```

Usunięcie znaku pod kursorem:

```typescript
multitapEditor.deleteCharacter()
```

Usunięcie znaku przed kursorem:

```typescript
multitapEditor.backspace()
```

## Współpraca z wyświetlaczami

Biblioteka nie jest związana z konkretnym
wyświetlaczem.

Może współpracować z wyświetlaczami:

- LCD1602
- LCD2004
- OLED SSD1306
- OLED SSD1309
- OLED SH1106
- TFT ST7735
- TFT ST7789
- Matrycami LED
- Innymi wyświetlaczami

Program użytkownika odpowiada za wyświetlanie
tekstu oraz graficzne przedstawienie kursora.

Kursor może być wyświetlany jako podkreślenie,
prostokąt, migający znak lub odwrócone kolory.

## Przewijanie tekstu

Przykład dla wyświetlacza o szerokości 16 znaków:

```typescript
multitapEditor.setWindowWidth(16)

let tekst = multitapEditor.getVisibleText()

let kursor = multitapEditor.getVisibleCursor()
```

Biblioteka automatycznie przesuwa widoczne
okno tekstu podczas poruszania kursorem.

## Wyniki testów

Platforma: BBC micro:bit V2

Wersja biblioteki: 0.0.3

| Parametr | Wynik |
|---|---:|
| Grupy testowe | 25 |
| Liczba testów | 199 |
| Testy zaliczone | 199 |
| Błędy | 0 |
| Skuteczność | 100% |

### Wydajność

| Operacja | Czas |
|---|---:|
| Zapis 1024 znaków ASCII | 645 ms |
| Usunięcie 1024 znaków ASCII | 344 ms |
| Zapis 1024 polskich znaków | 697 ms |
| Usunięcie 1024 polskich znaków | 357 ms |
| Błędy danych | 0 |

---

## Changelog

### Version 0.0.3

- Added explicit Polish uppercase conversion.
- Added tests for all Polish letters.
- Added custom uppercase mapping tests.
- Added Polish text editing tests.
- Added Polish character stress tests.
- Passed 199 of 199 hardware tests.

### Version 0.0.2

- Fixed variable initialization.
- Fixed undefined keypad mapping.
- Added safe automatic initialization.
- Improved hardware stability.

### Version 0.0.1

- Initial implementation.
- Multi-tap text input.
- Direct keyboard input.
- Cursor and text editing.
- Display window management.

---

## License

MIT

## Supported targets

* for PXT/microbit

