# SadaqahApps – Hadith Library (Native Android)

- **Package Name:** `com.sadaqahapps.hadithlibrary`
- **Tech Stack:** Kotlin, Jetpack Compose, Material 3, Navigation Compose, Room + FTS4, Kotlinx Serialization.
- **Visual Reference:** `docs/hadithapp_reference.jpeg`

## Library Header Artwork (`library_backdrop.jpg`)
`LibraryHeaderEnvironment.kt` includes a compiled architectural backdrop (Andalusian arch, mosque vista, bookshelves, and brass lantern) so the project compiles cleanly out of the box. If you wish to drop in a clean, UI-free photographic render of the library window scene, place it at:
`app/src/main/res/drawable-nodpi/library_backdrop.jpg`
It will automatically take precedence over the procedural canvas without any code changes.

## Offline Verified Hadith Dataset Import Format
To uphold authenticity, no fabricated or placeholder hadiths are bundled. Import any properly attributed JSON dataset offline via **Collections → + (Import)** matching:

```json
{
  "slug": "sahih-al-bukhari",
  "nameEnglish": "Sahih al-Bukhari",
  "nameArabic": "صحيح البخاري",
  "compiler": "Imam Muhammad ibn Ismail al-Bukhari",
  "sourceAttribution": "Your verified source attribution",
  "licenseInfo": "Dataset license",
  "books": [
    {
      "bookNumber": "1",
      "titleEnglish": "Revelation",
      "titleArabic": "كتاب بدء الوحي",
      "chapters": [
        {
          "chapterNumber": "1",
          "titleEnglish": "How the Divine Revelation started",
          "hadiths": [
            {
              "hadithNumber": "1",
              "collectionReference": "Sahih al-Bukhari 1",
              "arabicText": "...",
              "englishText": "...",
              "narrator": "Umar bin Al-Khattab",
              "grading": "Sahih",
              "gradingScholar": "Al-Bukhari"
            }
          ]
        }
      ]
    }
  ]
}
```
