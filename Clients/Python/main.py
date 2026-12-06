
import sys

from PySide6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QLabel, QPushButton,
    QTextEdit, QLineEdit, QComboBox, QVBoxLayout, QHBoxLayout,
    QFrame, QMessageBox, QScrollArea
)

from PySide6.QtCore import Qt, QThread, Signal
from PySide6.QtGui import QPixmap

from translator_client import TranslatorClient


# --------------------------------------------------
# THREAD : appels au serveur sans bloquer l'interface
# --------------------------------------------------

class Worker(QThread):

    result_ready = Signal(dict)

    def __init__(self, operation, *args):
        super().__init__()
        self.operation = operation
        self.args = args

    def run(self):
        try:
            result = self.operation(*self.args)

            if not isinstance(result, dict):
                result = {
                    "success": False,
                    "error": "Unexpected server response."
                }

        except Exception as e:
            result = {
                "success": False,
                "error": str(e)
            }

        self.result_ready.emit(result)


# --------------------------------------------------
# FENETRE PRINCIPALE
# --------------------------------------------------

class TranslatorWindow(QMainWindow):

    def __init__(self):
        super().__init__()

        self.client = TranslatorClient()

        self.username = None
        self.password = None
        self.authenticated = False
        self.favorite = False
        self.worker = None

        self.setWindowTitle("Darija Translator")

        self.setMinimumSize(750, 700)
        self.resize(950, 900)

        self.setStyleSheet("""
            QMainWindow {
                background-color: #f5f5f5;
            }

            QWidget {
                font-family: Arial;
                color: #30264a;
                font-size: 14px;
            }

            QFrame#appCard {
                background-color: #fdf3fa;
                border-radius: 18px;
            }

            QFrame#header {
                background: qlineargradient(
                    x1:0, y1:0, x2:1, y2:1,
                    stop:0 #ffffff,
                    stop:1 #fdf3fa
                );
                border-radius: 14px;
            }

            QFrame#whiteCard {
                background-color: white;
                border: 1px solid #f0dce9;
                border-radius: 14px;
            }

            QLabel#mainTitle {
                color: #b52074;
                font-size: 25px;
                font-weight: bold;
            }

            QLabel#subtitle {
                color: #806b7d;
                font-size: 13px;
            }

            QComboBox, QLineEdit, QTextEdit {
                background-color: white;
                border: 1px solid #f0dce9;
                border-radius: 10px;
                padding: 10px;
                selection-background-color: #b52074;
            }

            QTextEdit {
                color: #30264a;
            }

            QPushButton {
                background-color: white;
                color: #b52074;
                border: 1px solid #f0dce9;
                border-radius: 10px;
                padding: 10px 15px;
                font-weight: bold;
            }

            QPushButton:hover {
                background-color: #fdf3fa;
            }

            QPushButton:disabled {
                color: #999999;
                background-color: #eeeeee;
            }

            QPushButton#translateButton,
            QPushButton#authButton {
                color: white;
                border: none;
                background: qlineargradient(
                    x1:0, y1:0, x2:1, y2:0,
                    stop:0 #b52074,
                    stop:1 #a85aa3
                );
                padding: 13px;
            }

            QPushButton#translateButton:hover,
            QPushButton#authButton:hover {
                background-color: #94175e;
            }

            QFrame#resultCard {
                background: qlineargradient(
                    x1:0, y1:0, x2:1, y2:1,
                    stop:0 #b52074,
                    stop:1 #a85aa3
                );
                border-radius: 14px;
            }

            QLabel#resultTitle,
            QLabel#resultText {
                color: white;
            }

            QLabel#resultTitle {
                font-size: 16px;
                font-weight: bold;
            }

            QLabel#status {
                color: #806b7d;
                font-size: 12px;
            }
        """)

        self.create_interface()

    # --------------------------------------------------
    # CREATION DE L'INTERFACE
    # --------------------------------------------------

    def create_interface(self):

        central = QWidget()
        self.setCentralWidget(central)

        main_layout = QVBoxLayout(central)
        main_layout.setContentsMargins(15, 15, 15, 15)

        # SCROLL AREA
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)

        content = QWidget()
        layout = QVBoxLayout(content)

        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        app_card = QFrame()
        app_card.setObjectName("appCard")

        card_layout = QVBoxLayout(app_card)
        card_layout.setContentsMargins(20, 20, 20, 20)
        card_layout.setSpacing(15)

        # HEADER
        header = QFrame()
        header.setObjectName("header")

        header_layout = QVBoxLayout(header)
        header_layout.setAlignment(Qt.AlignCenter)

        logo = QLabel()

        pixmap = QPixmap("icons/logotranslator128.png")

        if not pixmap.isNull():
            logo.setPixmap(
                pixmap.scaled(
                    90, 90,
                    Qt.KeepAspectRatio,
                    Qt.SmoothTransformation
                )
            )
        else:
            logo.setText("🌍")
            logo.setStyleSheet("font-size: 40px;")

        logo.setAlignment(Qt.AlignCenter)

        title = QLabel("Darija Translator")
        title.setObjectName("mainTitle")
        title.setAlignment(Qt.AlignCenter)

        subtitle = QLabel(
            "Translate from English or French → الدارجة المغربية"
        )
        subtitle.setObjectName("subtitle")
        subtitle.setAlignment(Qt.AlignCenter)

        header_layout.addWidget(logo)
        header_layout.addWidget(title)
        header_layout.addWidget(subtitle)

        card_layout.addWidget(header)

        # --------------------------------------------------
        # LANGUAGE CARD
        # --------------------------------------------------

        language_card = QFrame()
        language_card.setObjectName("whiteCard")

        language_layout = QVBoxLayout(language_card)
        language_layout.setContentsMargins(20, 15, 20, 15)
        language_layout.setSpacing(12)

        languages_row = QHBoxLayout()
        languages_row.setSpacing(20)

        # SOURCE LANGUAGE
        source_layout = QVBoxLayout()

        source_label = QLabel("from language")

        self.source_language = QComboBox()
        self.source_language.addItems(["English", "French"])
        self.source_language.setMinimumHeight(45)

        source_layout.addWidget(source_label)
        source_layout.addWidget(self.source_language)

        # TARGET LANGUAGE
        target_layout = QVBoxLayout()

        target_label = QLabel("To")

        target_language = QLabel("🇲🇦 Moroccan Darija")
        target_language.setAlignment(Qt.AlignCenter)
        target_language.setMinimumHeight(45)

        target_language.setStyleSheet("""
            background-color: #fdf3fa;
            padding: 10px;
            border-radius: 10px;
            color: #b52074;
            font-weight: bold;
        """)

        target_layout.addWidget(target_label)
        target_layout.addWidget(target_language)

        languages_row.addLayout(source_layout, 1)
        languages_row.addLayout(target_layout, 1)

        language_layout.addLayout(languages_row)

        card_layout.addWidget(language_card)

        # --------------------------------------------------
        # SOURCE TEXT
        # --------------------------------------------------

        source_title = QLabel("Enter your text")

        self.source_text = QTextEdit()
        self.source_text.setPlaceholderText(
            "Enter your text here..."
        )
        self.source_text.setMinimumHeight(110)

        card_layout.addWidget(source_title)
        card_layout.addWidget(self.source_text)

        # --------------------------------------------------
        # SOURCE ACTIONS
        # --------------------------------------------------

        actions_layout = QHBoxLayout()
        actions_layout.setSpacing(12)

        self.clear_button = QPushButton("×")
        self.clear_button.setFixedSize(35, 35)
        self.clear_button.setStyleSheet("""
            QPushButton {
                background-color: transparent;
                color: #b52074;
                border: none;
                font-size: 25px;
                font-weight: bold;
                padding: 0px;
            }

            QPushButton:hover {
                color: #94175e;
                background-color: #fdf3fa;
                border-radius: 17px;
            }
        """)

        self.clear_button.clicked.connect(self.clear_text)

        actions_layout.addStretch()
        actions_layout.addWidget(self.clear_button)

        card_layout.addLayout(actions_layout)

        # --------------------------------------------------
        # TRANSLATE BUTTON
        # --------------------------------------------------

        self.translate_button = QPushButton("Translate")
        self.translate_button.setObjectName("translateButton")
        self.translate_button.setMinimumHeight(48)

        self.translate_button.clicked.connect(self.translate_text)

        card_layout.addWidget(self.translate_button)

        # --------------------------------------------------
        # RESULT CARD
        # --------------------------------------------------

        self.result_card = QFrame()
        self.result_card.setObjectName("resultCard")

        result_layout = QVBoxLayout(self.result_card)
        result_layout.setContentsMargins(15, 15, 15, 15)
        result_layout.setSpacing(12)

        result_header = QHBoxLayout()

        result_title = QLabel("🇲🇦 Moroccan Darija")
        result_title.setObjectName("resultTitle")


        result_header.addWidget(result_title)
        result_header.addStretch()

        self.result_text = QTextEdit()
        self.result_text.setReadOnly(True)
        self.result_text.setLayoutDirection(Qt.RightToLeft)
        self.result_text.setAlignment(Qt.AlignRight)
        self.result_text.setMinimumHeight(100)

        self.result_text.setStyleSheet("""
            QTextEdit {
                background-color: transparent;
                color: white;
                border: none;
                font-size: 17px;
                padding: 5px;
            }
        """)

        # RESULT ACTIONS
        result_actions = QHBoxLayout()
        result_actions.setSpacing(10)

        copy_button = QPushButton("Copy")

        copy_button.clicked.connect(self.copy_result)


        result_actions.addWidget(copy_button)


        result_layout.addLayout(result_header)
        result_layout.addWidget(self.result_text)
        result_layout.addLayout(result_actions)

        card_layout.addWidget(self.result_card)

        # --------------------------------------------------
        # AUTHENTICATION CARD
        # --------------------------------------------------

        auth_card = QFrame()
        auth_card.setObjectName("whiteCard")

        auth_layout = QVBoxLayout(auth_card)
        auth_layout.setContentsMargins(20, 15, 20, 15)
        auth_layout.setSpacing(10)

        auth_title = QLabel("🔐 Authentication")
        auth_title.setStyleSheet(
            "font-size: 17px; font-weight: bold; color: #b52074;"
        )

        self.username_input = QLineEdit()
        self.username_input.setPlaceholderText("Username")

        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("Password")
        self.password_input.setEchoMode(QLineEdit.Password)

        self.auth_button = QPushButton("Authenticate")
        self.auth_button.setObjectName("authButton")
        self.auth_button.setMinimumHeight(45)

        self.auth_button.clicked.connect(self.authenticate)

        self.status_label = QLabel(
            "Please authenticate first."
        )
        self.status_label.setObjectName("status")
        self.status_label.setAlignment(Qt.AlignCenter)

        auth_layout.addWidget(auth_title)
        auth_layout.addWidget(self.username_input)
        auth_layout.addWidget(self.password_input)
        auth_layout.addWidget(self.auth_button)
        auth_layout.addWidget(self.status_label)

        card_layout.addWidget(auth_card)

        # AJOUT DE LA CARTE PRINCIPALE
        layout.addWidget(app_card)

        scroll.setWidget(content)
        main_layout.addWidget(scroll)

    # --------------------------------------------------
    # AUTHENTIFICATION
    # --------------------------------------------------

    def authenticate(self):

        username = self.username_input.text().strip()
        password = self.password_input.text()

        if not username or not password:
            QMessageBox.warning(
                self,
                "Authentication",
                "Please enter your username and password."
            )
            return

        if self.worker is not None and self.worker.isRunning():
            return

        self.auth_button.setEnabled(False)
        self.status_label.setText("Checking credentials...")

        self.worker = Worker(
            self.client.authenticate,
            username,
            password
        )

        self.worker.result_ready.connect(
            lambda result: self.authentication_finished(
                result, username, password
            )
        )

        self.worker.start()

    def authentication_finished(
        self, result, username, password
    ):

        self.auth_button.setEnabled(True)

        if result.get("success"):

            self.username = username
            self.password = password
            self.authenticated = True

            self.status_label.setText(
                "✓ Authentication successful!"
            )

            self.status_label.setStyleSheet(
                "color: green;"
            )

        else:

            self.authenticated = False
            self.username = None
            self.password = None

            self.status_label.setText(
                result.get("error", "Authentication failed.")
            )

            self.status_label.setStyleSheet(
                "color: red;"
            )

    # --------------------------------------------------
    # TRADUCTION
    # --------------------------------------------------

    def translate_text(self):

        text = self.source_text.toPlainText().strip()

        if not text:
            QMessageBox.warning(
                self,
                "Translation",
                "Please enter a text to translate."
            )
            return

        if not self.authenticated:
            QMessageBox.warning(
                self,
                "Authentication",
                "Please authenticate before translating."
            )
            return

        if self.worker is not None and self.worker.isRunning():
            return

        language = self.source_language.currentText()

        self.translate_button.setEnabled(False)
        self.translate_button.setText("Translating...")

        self.worker = Worker(
            self.client.translate,
            text,
            language,
            self.username,
            self.password
        )

        self.worker.result_ready.connect(
            self.translation_finished
        )

        self.worker.start()

    def translation_finished(self, result):

        self.translate_button.setEnabled(True)
        self.translate_button.setText("Translate")

        if result.get("success"):

            self.result_text.setPlainText(
                result.get("translation", "")
            )

        else:

            QMessageBox.critical(
                self,
                "Translation error",
                result.get("error", "Translation failed.")
            )

    # --------------------------------------------------
    # AUTRES BOUTONS
    # --------------------------------------------------

    def clear_text(self):

        self.source_text.clear()
        self.result_text.clear()

    def copy_result(self):

        text = self.result_text.toPlainText()

        if text:
            QApplication.clipboard().setText(text)

            QMessageBox.information(
                self,
                "Copy",
                "Translation copied!"
            )

    def share_result(self):

        text = self.result_text.toPlainText()

        if text:
            QApplication.clipboard().setText(text)

            QMessageBox.information(
                self,
                "Share",
                "Translation copied. You can now share it."
            )







# --------------------------------------------------
# DEMARRAGE
# --------------------------------------------------

if __name__ == "__main__":

    app = QApplication(sys.argv)

    window = TranslatorWindow()
    window.show()

    sys.exit(app.exec())
