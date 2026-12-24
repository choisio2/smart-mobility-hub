/** 도시 전체 장면: 배치 데이터를 읽어 각 요소를 놓는다. compact(모바일)이면 개수를 줄인다. */
import BikeStation from "./BikeStation.jsx";
import Building from "./Building.jsx";
import Bush from "./Bush.jsx";
import ChargeRing from "./ChargeRing.jsx";
import EvCharger from "./EvCharger.jsx";
import Ground from "./Ground.jsx";
import MainCar from "./MainCar.jsx";
import MapPin from "./MapPin.jsx";
import ParkedCar from "./ParkedCar.jsx";
import Road from "./Road.jsx";
import StudioLights from "./StudioLights.jsx";
import Tree from "./Tree.jsx";
import { BUILDINGS, BUSHES, PARKED_CARS, TREES } from "./cityLayout.js";

const key = (item) => item.position.join();

export default function CityScene({ compact, carRef, storyRef, showRing }) {
  const parkedCars = compact ? PARKED_CARS.slice(0, 2) : PARKED_CARS;

  return (
    <>
      <StudioLights shadowMapSize={compact ? 1024 : 2048} />
      <Ground />
      <Road />
      {BUILDINGS.map((item) => <Building key={key(item)} {...item} />)}
      {TREES.map((item) => <Tree key={key(item)} {...item} />)}
      {BUSHES.map((item) => <Bush key={key(item)} {...item} />)}
      {parkedCars.map((item) => <ParkedCar key={key(item)} {...item} />)}
      <MainCar carRef={carRef} />
      <BikeStation count={compact ? 3 : 5} />
      <EvCharger />
      {showRing && <ChargeRing storyRef={storyRef} />}
      <MapPin />
    </>
  );
}
