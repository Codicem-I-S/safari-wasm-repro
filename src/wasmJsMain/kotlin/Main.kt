import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.text.BasicText
import androidx.compose.ui.Alignment
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.window.ComposeViewport

private var draws = 0

@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    println("[repro] main")
    ComposeViewport {
        Box(
            Modifier
                .fillMaxSize()
                .drawBehind { if (draws++ < 3) println("[repro] draw ${size.width}x${size.height}") }
                .background(Color(0xFFE8F0FE)),
            contentAlignment = Alignment.Center,
        ) {
            BasicText("Hello from Compose Multiplatform 1.13 on Wasm")
        }
    }
}
