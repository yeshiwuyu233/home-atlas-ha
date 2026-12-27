"""Serve the Home Atlas vehicle data through an authenticated endpoint."""

from pathlib import Path

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers.typing import ConfigType


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the read-only archive endpoint."""
    archive = Path(hass.config.path('.cache', 'home_atlas', 'teslamate_data.json'))
    hass.http.register_view(VehicleArchiveView(hass, archive))
    return True


class VehicleArchiveView(HomeAssistantView):
    """Provide the current private export to signed-in Home Assistant users."""

    url = '/api/atlas_vehicle_archive/history'
    name = 'api:atlas_vehicle_archive:history'
    requires_auth = True

    def __init__(self, hass: HomeAssistant, archive: Path) -> None:
        self._hass = hass
        self._archive = archive

    async def get(self, request: web.Request) -> web.FileResponse:
        """Return the current export, without cache reuse by proxies or clients."""
        if not await self._hass.async_add_executor_job(self._archive.is_file):
            raise web.HTTPNotFound(text='Vehicle archive is not available')
        return web.FileResponse(self._archive, headers={'Cache-Control': 'private, no-store'})
