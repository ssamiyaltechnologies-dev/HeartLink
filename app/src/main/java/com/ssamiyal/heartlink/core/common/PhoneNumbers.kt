package com.ssamiyal.heartlink.core.common

object PhoneNumbers {
    const val DEFAULT_COUNTRY_CODE = "+91"

    /**
     * Normalises user input to E.164, or returns null if it can't be a valid number.
     * Indian numbers (+91) must be 10 digits starting with 6–9; others get a generic length check.
     */
    fun toE164(countryCode: String, number: String): String? {
        val cc = countryCode.filter(Char::isDigit)
        var national = number.filter(Char::isDigit)
        if (cc.isEmpty() || cc.length > 3 || cc.startsWith('0')) return null
        if (cc == "91") {
            national = national.removePrefix("0")
            if (national.length != 10 || national.first() !in '6'..'9') return null
        } else if ((cc.length + national.length) !in 8..15) {
            return null
        }
        return "+$cc$national"
    }

    /** "+919876543210" -> "+91 ••••••3210", for display without echoing the full number. */
    fun masked(e164: String): String {
        val tail = e164.takeLast(4)
        val head = if (e164.startsWith("+91")) "+91 " else ""
        return "$head••••••$tail"
    }
}
