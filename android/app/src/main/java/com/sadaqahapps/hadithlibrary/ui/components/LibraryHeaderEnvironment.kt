package com.sadaqahapps.hadithlibrary.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sadaqahapps.hadithlibrary.ui.theme.SadaqahColors
import com.sadaqahapps.hadithlibrary.ui.theme.TaglineTextStyle

/**
 * Architectural Islamic Library header inspired by hadithapp.jpeg:
 * - Uses `res/drawable-nodpi/library_backdrop.jpg` automatically when provided.
 * - Falls back to a layered architectural rendering featuring bookshelves,
 *   the Andalusian horseshoe/ogee window arch, realistic sunlit mosque dome & minaret,
 *   hanging & tabletop brass lanterns, and a carved wooden rahle bookstand.
 */
@Composable
fun LibraryHeroEnvironment(
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    onSearchSubmit: () -> Unit,
    onAdvancedFilterClick: () -> Unit,
    onSettingsClick: () -> Unit,
    modifier: Modifier = Modifier,
    hadithOfTheDayContent: @Composable () -> Unit
) {
    val context = LocalContext.current
    val optionalBackdropId = remember(context) {
        context.resources.getIdentifier("library_backdrop", "drawable", context.packageName)
    }

    Box(modifier = modifier.fillMaxWidth()) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(332.dp)
        ) {
            if (optionalBackdropId != 0) {
                Image(
                    painter = painterResource(id = optionalBackdropId),
                    contentDescription = "Traditional Islamic library with Andalusian mosque window",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                TraditionalLibraryArchitecturalCanvas(modifier = Modifier.fillMaxSize())
            }

            // Deep Forest Green Vignette on top-left for SadaqahApps branding legibility
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(
                                SadaqahColors.ForestGreenDeep.copy(alpha = 0.88f),
                                SadaqahColors.ForestGreen.copy(alpha = 0.54f),
                                Color.Transparent
                            )
                        )
                    )
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                SadaqahColors.ForestGreenDeep.copy(alpha = 0.42f),
                                Color.Transparent,
                                SadaqahColors.DarkWood.copy(alpha = 0.40f)
                            )
                        )
                    )
            )

            // Header Branding & Settings Row
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        SadaqahCrestLogo(size = 46.dp)
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "SadaqahApps",
                                color = SadaqahColors.MutedGold,
                                fontFamily = FontFamily.Serif,
                                fontWeight = FontWeight.Medium,
                                fontSize = 14.sp
                            )
                            Text(
                                text = "Hadith Library",
                                color = SadaqahColors.WarmIvory,
                                fontFamily = FontFamily.Serif,
                                fontWeight = FontWeight.Bold,
                                fontSize = 23.sp,
                                lineHeight = 26.sp
                            )
                            Text(
                                text = "Learn • Reflect • Live by the Sunnah",
                                style = TaglineTextStyle,
                                color = SadaqahColors.WarmIvory.copy(alpha = 0.86f)
                            )
                        }
                    }

                    Surface(
                        shape = CircleShape,
                        color = SadaqahColors.ForestGreenDeep.copy(alpha = 0.85f),
                        border = BorderStroke(1.dp, SadaqahColors.WarmIvory.copy(alpha = 0.65f)),
                        modifier = Modifier.size(38.dp)
                    ) {
                        IconButton(onClick = onSettingsClick) {
                            Icon(
                                imageVector = Icons.Default.Settings,
                                contentDescription = "Settings",
                                tint = SadaqahColors.WarmIvory,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                LibrarySearchField(
                    query = searchQuery,
                    onQueryChange = onSearchQueryChange,
                    onSubmit = onSearchSubmit,
                    onFilterClick = onAdvancedFilterClick
                )
            }
        }

        // Overlapping Hadith of the Day card anchored over the library horizon
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 192.dp, start = 16.dp, end = 16.dp, bottom = 10.dp)
        ) {
            hadithOfTheDayContent()
        }
    }
}

@Composable
private fun LibrarySearchField(
    query: String,
    onQueryChange: (String) -> Unit,
    onSubmit: () -> Unit,
    onFilterClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(46.dp),
        shape = RoundedCornerShape(24.dp),
        color = SadaqahColors.WarmIvory,
        border = BorderStroke(1.dp, SadaqahColors.CardBorderGold),
        shadowElevation = 4.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.Search,
                contentDescription = "Search",
                tint = SadaqahColors.ForestGreen,
                modifier = Modifier
                    .size(20.dp)
                    .clickable(onClick = onSubmit)
            )
            Spacer(modifier = Modifier.width(10.dp))
            Box(
                modifier = Modifier.weight(1f),
                contentAlignment = Alignment.CenterStart
            ) {
                if (query.isEmpty()) {
                    Text(
                        text = "Search hadith, phrase, narrator or reference...",
                        color = SadaqahColors.InkMuted,
                        fontSize = 13.5.sp,
                        maxLines = 1
                    )
                }
                BasicTextField(
                    value = query,
                    onValueChange = onQueryChange,
                    singleLine = true,
                    textStyle = TextStyle(
                        color = SadaqahColors.InkPrimary,
                        fontSize = 14.sp
                    ),
                    cursorBrush = SolidColor(SadaqahColors.ForestGreen),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                    keyboardActions = KeyboardActions(onSearch = { onSubmit() }),
                    modifier = Modifier.fillMaxWidth()
                )
            }
            Spacer(modifier = Modifier.width(8.dp))
            Canvas(
                modifier = Modifier
                    .size(22.dp)
                    .clip(CircleShape)
                    .clickable(onClick = onFilterClick)
                    .padding(3.dp)
            ) {
                val w = size.width
                val h = size.height
                val funnel = Path().apply {
                    moveTo(w * 0.1f, h * 0.15f)
                    lineTo(w * 0.9f, h * 0.15f)
                    lineTo(w * 0.58f, h * 0.54f)
                    lineTo(w * 0.58f, h * 0.90f)
                    lineTo(w * 0.42f, h * 0.80f)
                    lineTo(w * 0.42f, h * 0.54f)
                    close()
                }
                drawPath(funnel, color = SadaqahColors.ForestGreen)
            }
        }
    }
}

@Composable
private fun TraditionalLibraryArchitecturalCanvas(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height

        // Base warm stone & plaster interior wall
        drawRect(
            brush = Brush.verticalGradient(
                colors = listOf(
                    Color(0xFF473322),
                    Color(0xFF6B533B),
                    Color(0xFF392518)
                )
            )
        )

        // Carved plaster spandrel panel around the Andalusian window
        val archCenterX = w * 0.72f
        val archTopY = h * 0.08f
        val archWidth = w * 0.39f
        val archBottomY = h * 0.80f

        drawRect(
            color = Color(0xFF9F886A).copy(alpha = 0.25f),
            topLeft = Offset(archCenterX - archWidth * 0.60f, archTopY - 10f),
            size = Size(archWidth * 1.20f, archBottomY - archTopY + 12f)
        )

        // Distinctive Andalusian horseshoe/ogee arch path
        val archPath = Path().apply {
            moveTo(archCenterX, archTopY)
            cubicTo(
                archCenterX + archWidth * 0.46f, archTopY + h * 0.08f,
                archCenterX + archWidth * 0.56f, archTopY + h * 0.26f,
                archCenterX + archWidth * 0.45f, archTopY + h * 0.42f
            )
            lineTo(archCenterX + archWidth * 0.41f, archBottomY)
            lineTo(archCenterX - archWidth * 0.41f, archBottomY)
            lineTo(archCenterX - archWidth * 0.45f, archTopY + h * 0.42f)
            cubicTo(
                archCenterX - archWidth * 0.56f, archTopY + h * 0.26f,
                archCenterX - archWidth * 0.46f, archTopY + h * 0.08f,
                archCenterX, archTopY
            )
            close()
        }

        // Sunlit morning sky & atmospheric haze visible through the arch
        drawPath(
            path = archPath,
            brush = Brush.verticalGradient(
                colors = listOf(
                    Color(0xFFD5DFDE),
                    Color(0xFFF6E3C3),
                    Color(0xFFE7C491)
                ),
                startY = archTopY,
                endY = archBottomY
            )
        )

        // Realistic distant mosque dome, secondary dome, and tall minaret outside
        val mosqueStone = Color(0xFFAE9777)
        val mosqueShadow = Color(0xFF8C7456)
        val domePath = Path().apply {
            moveTo(archCenterX + w * 0.03f, h * 0.31f)
            cubicTo(
                archCenterX + w * 0.085f, h * 0.37f,
                archCenterX + w * 0.095f, h * 0.45f,
                archCenterX + w * 0.095f, h * 0.56f
            )
            lineTo(archCenterX - w * 0.035f, h * 0.56f)
            cubicTo(
                archCenterX - w * 0.035f, h * 0.45f,
                archCenterX - w * 0.025f, h * 0.37f,
                archCenterX + w * 0.03f, h * 0.31f
            )
            close()
        }
        drawPath(domePath, color = mosqueStone)
        // Minaret on left
        drawRect(
            color = mosqueShadow,
            topLeft = Offset(archCenterX - w * 0.095f, h * 0.26f),
            size = Size(w * 0.030f, h * 0.31f)
        )
        drawPath(
            path = Path().apply {
                moveTo(archCenterX - w * 0.080f, h * 0.19f)
                lineTo(archCenterX - w * 0.058f, h * 0.26f)
                lineTo(archCenterX - w * 0.102f, h * 0.26f)
                close()
            },
            color = mosqueShadow
        )
        // Palm foliage accent outside window
        drawCircle(
            color = Color(0xFF6B7B54).copy(alpha = 0.72f),
            radius = w * 0.045f,
            center = Offset(archCenterX + w * 0.12f, h * 0.50f)
        )
        // Mosque courtyard facade
        drawRect(
            color = Color(0xFF9E8768),
            topLeft = Offset(archCenterX - w * 0.155f, h * 0.54f),
            size = Size(w * 0.31f, h * 0.24f)
        )

        // Carved Andalusian arch stone border + inner arabesque line
        drawPath(path = archPath, color = Color(0xFFC5AF8C), style = Stroke(width = 14f))
        drawPath(path = archPath, color = Color(0xFF5D4630), style = Stroke(width = 3f))

        // Left & Right wooden bookshelves
        val shelfWidth = w * 0.18f
        listOf(0f, w - shelfWidth).forEach { startX ->
            drawRect(
                color = Color(0xFF2B180E),
                topLeft = Offset(startX, 0f),
                size = Size(shelfWidth, h)
            )
            for (row in 0..4) {
                val shelfY = h * (0.14f + row * 0.17f)
                drawRect(
                    color = Color(0xFF4E2F1B),
                    topLeft = Offset(startX, shelfY),
                    size = Size(shelfWidth, 8f)
                )
                val spineColors = listOf(
                    Color(0xFF633223),
                    Color(0xFF3A4834),
                    Color(0xFF7B562D),
                    Color(0xFF4C2A1E),
                    Color(0xFF8C6B38)
                )
                var bx = startX + 6f
                var idx = 0
                while (bx < startX + shelfWidth - 10f) {
                    val bw = 11f + (idx % 3) * 3f
                    val bh = (h * 0.12f) - (idx % 2) * 5f
                    drawRoundRect(
                        color = spineColors[(idx + row) % spineColors.size],
                        topLeft = Offset(bx, shelfY - bh),
                        size = Size(bw, bh),
                        cornerRadius = CornerRadius(2f, 2f)
                    )
                    // Gold leaf spine accent
                    drawLine(
                        color = SadaqahColors.MutedGold.copy(alpha = 0.55f),
                        start = Offset(bx + 2f, shelfY - bh * 0.72f),
                        end = Offset(bx + bw - 2f, shelfY - bh * 0.72f),
                        strokeWidth = 1.5f
                    )
                    bx += bw + 2f
                    idx++
                }
            }
        }

        // Tabletop glowing lantern on lower-left stacked books
        val leftLanternX = w * 0.13f
        val leftLanternY = h * 0.61f
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(SadaqahColors.WarmLanternGlow.copy(alpha = 0.55f), Color.Transparent),
                center = Offset(leftLanternX, leftLanternY),
                radius = 48f
            ),
            radius = 48f,
            center = Offset(leftLanternX, leftLanternY)
        )
        drawRoundRect(
            color = Color(0xFF6E4A23),
            topLeft = Offset(leftLanternX - 10f, leftLanternY - 14f),
            size = Size(20f, 28f),
            cornerRadius = CornerRadius(5f, 5f)
        )
        drawRoundRect(
            color = SadaqahColors.WarmLanternGlow,
            topLeft = Offset(leftLanternX - 6f, leftLanternY - 10f),
            size = Size(12f, 18f),
            cornerRadius = CornerRadius(3f, 3f)
        )

        // Carved wooden rahle (folding bookstand) on lower right
        val rahleBaseX = w * 0.85f
        val rahleBaseY = h * 0.85f
        drawLine(
            color = Color(0xFF5A3720),
            start = Offset(rahleBaseX - 28f, rahleBaseY),
            end = Offset(rahleBaseX + 24f, rahleBaseY - 36f),
            strokeWidth = 7f
        )
        drawLine(
            color = Color(0xFF492B17),
            start = Offset(rahleBaseX + 28f, rahleBaseY),
            end = Offset(rahleBaseX - 24f, rahleBaseY - 36f),
            strokeWidth = 7f
        )

        // Hanging brass lantern on upper right
        val lanternX = w * 0.84f
        drawLine(
            color = Color(0xFF382718),
            start = Offset(lanternX, 0f),
            end = Offset(lanternX, h * 0.16f),
            strokeWidth = 3f
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(SadaqahColors.WarmLanternGlow.copy(alpha = 0.65f), Color.Transparent),
                center = Offset(lanternX, h * 0.24f),
                radius = 58f
            ),
            radius = 58f,
            center = Offset(lanternX, h * 0.24f)
        )
        drawRoundRect(
            color = Color(0xFF704B24),
            topLeft = Offset(lanternX - 12f, h * 0.16f),
            size = Size(24f, 34f),
            cornerRadius = CornerRadius(6f, 6f)
        )
        drawRoundRect(
            color = SadaqahColors.WarmLanternGlow,
            topLeft = Offset(lanternX - 8f, h * 0.20f),
            size = Size(16f, 22f),
            cornerRadius = CornerRadius(4f, 4f)
        )
    }
}
