"""Rebuild the three home-page illustration sets for briefs 006–008."""

import sys

sys.dont_write_bytecode = True

import classrooms
import teaching_day
import wizard


def main():
    teaching_day.build()
    wizard.build()
    classrooms.build()


if __name__ == "__main__":
    main()
