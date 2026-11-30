package com.ssamiyal.heartlink.core.common

import java.time.LocalDate
import java.time.ZoneOffset

/**
 * Today's date in UTC. Dates of birth are stored as UTC midnight and firestore.rules checks age
 * against request.time (UTC), so the client uses the same day boundary to avoid accepting a
 * profile the server would reject.
 */
fun todayUtc(): LocalDate = LocalDate.now(ZoneOffset.UTC)
