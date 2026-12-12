package lk.xeducation.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import lk.xeducation.app.ui.screens.*
import lk.xeducation.app.ui.theme.XEducationTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            XEducationTheme {
                val navController = rememberNavController()
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route ?: "home"

                val showMainTopBar = !currentRoute.startsWith("article/")
                val title = when (currentRoute) {
                    "home" -> "XEducation"
                    "articles" -> "පාඩම් සහ ලිපි"
                    "effects" -> "කායික හා මානසික බලපෑම්"
                    "videos" -> "වීඩියෝ පාඩම්"
                    "faq" -> "නිතර අසන ප්‍රශ්න"
                    "quiz" -> "දැනුම මැනීම"
                    "helplines" -> "හදිසි උපකාරක අංක"
                    else -> "XEducation"
                }

                Scaffold(
                    topBar = {
                        if (showMainTopBar) {
                            @OptIn(ExperimentalMaterial3Api::class)
                            TopAppBar(
                                title = { Text(title) },
                                navigationIcon = {
                                    if (currentRoute != "home") {
                                        IconButton(onClick = { navController.popBackStack() }) {
                                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "ආපසු")
                                        }
                                    }
                                }
                            )
                        }
                    }
                ) { padding ->
                    NavHost(
                        navController = navController,
                        startDestination = "home",
                        modifier = Modifier.padding(padding)
                    ) {
                        composable("home") {
                            HomeScreen(onNavigate = { route -> navController.navigate(route) })
                        }
                        composable("articles") {
                            ArticlesScreen(onArticleClick = { id -> navController.navigate("article/$id") })
                        }
                        composable("article/{id}") { backStackEntry ->
                            val id = backStackEntry.arguments?.getString("id") ?: ""
                            ArticleDetailScreen(articleId = id, onBack = { navController.popBackStack() })
                        }
                        composable("effects") { EffectsScreen() }
                        composable("videos") { VideosScreen() }
                        composable("faq") { FaqScreen() }
                        composable("quiz") { QuizScreen() }
                        composable("helplines") { HelplinesScreen() }
                    }
                }
            }
        }
    }
}
