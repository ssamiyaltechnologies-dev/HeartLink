package com.ssamiyal.heartlink.core.common

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PhoneNumbersTest {

    @Test fun indianMobileIsNormalised() {
        assertEquals("+919876543210", PhoneNumbers.toE164("+91", "98765 43210"))
        assertEquals("+919876543210", PhoneNumbers.toE164("+91", "09876543210"))
    }

    @Test fun invalidIndianNumbersAreRejected() {
        assertNull(PhoneNumbers.toE164("+91", "5876543210"))
        assertNull(PhoneNumbers.toE164("+91", "987654321"))
    }

    @Test fun otherCountriesGetLengthCheck() {
        assertEquals("+14155550100", PhoneNumbers.toE164("+1", "(415) 555-0100"))
        assertNull(PhoneNumbers.toE164("+1", "555"))
        assertNull(PhoneNumbers.toE164("", "4155550100"))
    }

    @Test fun maskingHidesAllButLastFourDigits() {
        assertEquals("+91 ••••••3210", PhoneNumbers.masked("+919876543210"))
    }
}
