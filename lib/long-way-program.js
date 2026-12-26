export const COUNT = 7
export const TYPE_SLOT = '§'

// Real Kotlin, it compiles with `posts`, `talks` and a sealed interface Work { date, line },
// where line is the year and the title.
// Not one lambda in it, only delegation, references and an object that implements a function type.
export const PROGRAM = `object Esa : List<Work> by posts + talks

fun main() = Esa
    .latest<${TYPE_SLOT}>(${COUNT})
    .forEach(Work::line then ::println)

inline fun <reified T : Work> List<Work>.latest(n: Int) =
    filterIsInstance<T>()
        .sortedByDescending(Work::date)
        .take(n)

infix fun <A, B, C> ((A) -> B).then(next: (B) -> C) = `

export const LONG = `object : (A) -> C {
    override fun invoke(a: A) = next(this@then(a))
}`
