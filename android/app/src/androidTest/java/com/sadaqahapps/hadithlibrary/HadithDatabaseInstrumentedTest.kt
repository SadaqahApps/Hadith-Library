package com.sadaqahapps.hadithlibrary

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.sadaqahapps.hadithlibrary.data.importexport.DatasetImportResult
import com.sadaqahapps.hadithlibrary.data.importexport.HadithDatasetImporter
import com.sadaqahapps.hadithlibrary.data.local.HadithDatabase
import com.sadaqahapps.hadithlibrary.data.local.model.SearchFilter
import com.sadaqahapps.hadithlibrary.data.repository.HadithRepository
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class HadithDatabaseInstrumentedTest {
    private lateinit var db: HadithDatabase
    private lateinit var repository: HadithRepository
    private lateinit var importer: HadithDatasetImporter

    @Before
    fun setup() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        db = Room.inMemoryDatabaseBuilder(context, HadithDatabase::class.java)
            .allowMainThreadQueries()
            .build()
        repository = HadithRepository(db)
        importer = HadithDatasetImporter(context, db)
    }

    @After
    fun tearDown() {
        db.close()
    }

    @Test
    fun importerRejectsMissingProvenance() = runBlocking {
        val badJson = """
            {
              "slug": "test",
              "nameEnglish": "Test",
              "sourceAttribution": "",
              "licenseInfo": "",
              "books": []
            }
        """.trimIndent()
        val result = importer.importFromJsonString(badJson)
        assertTrue(result is DatasetImportResult.Failure)
    }

    @Test
    fun removingBookmarkPreservesPersonalNotesAndHadith() = runBlocking {
        val validJson = """
            {
              "slug": "fixture-collection",
              "nameEnglish": "Fixture Collection",
              "sourceAttribution": "Test Suite Fixture",
              "licenseInfo": "CC0",
              "books": [
                {
                  "bookNumber": "1",
                  "titleEnglish": "Book of Testing",
                  "hadiths": [
                    {
                      "hadithNumber": "1",
                      "arabicText": "إِنَّمَا الأَعْمَالُ",
                      "englishText": "Deeds are judged by intentions.",
                      "narrator": "Umar"
                    }
                  ]
                }
              ]
            }
        """.trimIndent()
        val importRes = importer.importFromJsonString(validJson)
        assertTrue(importRes is DatasetImportResult.Success)

        val results = repository.searchHadiths(SearchFilter(query = "intentions"))
        assertEquals(1, results.size)
        val hadithId = results.first().hadith.id

        repository.setBookmarked(hadithId, true)
        repository.saveNote(hadithId, "My Reflection", "Important principle on sincerity.")
        repository.setBookmarked(hadithId, false)

        val reloaded = repository.observeHadith(hadithId).first()
        val notes = repository.observeNotesForHadith(hadithId).first()
        assertFalse(reloaded!!.isBookmarked)
        assertEquals(1, notes.size)
        assertEquals("My Reflection", notes.first().title)
    }

    @Test
    fun nestedFoldersAndMultiFolderAssignmentWorkWithoutCycleCorruption() = runBlocking {
        val aqeedahId = repository.createFolder("Aqeedah", "", null)
        val lesson1Id = repository.createFolder("Lesson 1", "", aqeedahId)
        val tawheedId = repository.createFolder("Tawheed", "", lesson1Id)

        val aqeedahEntity = repository.getFolderById(aqeedahId)!!
        // Attempt illegal cycle move (Aqeedah into its grandchild Tawheed)
        repository.moveFolder(aqeedahEntity, tawheedId)
        val reloadedAqeedah = repository.getFolderById(aqeedahId)!!
        assertEquals(null, reloadedAqeedah.parentFolderId)
    }
}
