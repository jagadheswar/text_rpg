"""Small interfaces shared by the combat engine."""

from abc import ABC, abstractmethod


class Healable(ABC):
    """Something that can restore hit points up to a maximum."""

    @property
    @abstractmethod
    def max_hp(self) -> int:
        """Maximum hit points."""

    @abstractmethod
    def heal(self, amount: int) -> int:
        """Restore hit points and return the amount actually healed."""


class Attackable(ABC):
    """Something that can receive damage and has a defense value."""

    @property
    @abstractmethod
    def defense(self) -> int:
        """Current defense, used to reduce incoming damage."""

    @property
    @abstractmethod
    def is_alive(self) -> bool:
        """Whether this character can still act."""

    @abstractmethod
    def take_damage(self, amount: int) -> int:
        """Apply damage and return the hit points actually lost."""
