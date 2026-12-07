from app.admin_products import custom_id_conflict


class _Cursor:
    def __init__(self, row):
        self.row = row
        self.params = None

    def execute(self, _sql, params):
        self.params = params

    def fetchone(self):
        return self.row


def test_taken_id_names_the_other_product():
    message = custom_id_conflict(_Cursor({"name_zh": "測試項鍊"}), "N-006", "abc")
    assert "N-006" in message and "測試項鍊" in message


def test_free_or_empty_id_is_accepted():
    cursor = _Cursor(None)
    assert custom_id_conflict(cursor, "N-099") is None
    assert cursor.params == ("N-099", None, None)
    assert custom_id_conflict(_Cursor({"name_zh": "x"}), None) is None
