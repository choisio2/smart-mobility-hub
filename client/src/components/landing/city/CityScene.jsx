/** 도시 전체 장면: 배치 데이터를 읽어 각 요소를 놓는다. compact(모바일)이면 개수를 줄인다. */
import BikeStation from "../../three/BikeStation.jsx";
import Building from "../../three/Building.jsx";
import Bush from "../../three/Bush.jsx";
import MainCar from "../../three/MainCar.jsx";
import MapPin from "../../three/MapPin.jsx";
import ParkedCar from "../../three/ParkedCar.jsx";
import RoadSurface from "../../three/RoadSurface.jsx";
import StudioLights from "../../three/StudioLights.jsx";
import Tree from "../../three/Tree.jsx";
import ChargeRing from "./ChargeRing.jsx";
import EvCharger from "./EvCharger.jsx";
import Ground from "./Ground.jsx";
import { BIKE_STATION, BUILDINGS, BUSHES, MAP_PIN, PARKED_CARS, TREES } from "./cityLayout.js";
import { getDrivePose } from "./drivePath.js";
import { ROAD_WIDTH, roadCurve } from "./roadPath.js";

const START = getDrivePose(0);
const key = (item) => item.position.join();

export default function CityScene({ compact, carRef, storyRef, showRing }) {
  const parkedCars = compact ? PARKED_CARS.slice(0, 2) : PARKED_CARS;

  return (
    <>
      <StudioLights shadowMapSize={compact ? 1024 : 2048} />
      <Ground />
      <RoadSurface curve={roadCurve} width={ROAD_WIDTH} />
      {BUILDINGS.map((item) => <Building key={key(item)} {...item} />)}
      {TREES.map((item) => <Tree key={key(item)} {...item} />)}
      {BUSHES.map((item) => <Bush key={key(item)} {...item} />)}
      {parkedCars.map((item) => <ParkedCar key={key(item)} {...item} />)}
      <MainCar position={[START.position.x, START.position.z]} rotationY={START.rotationY} carRef={carRef} />
      <BikeStation position={BIKE_STATION.position} count={compact ? 3 : 5} />
      <EvCharger />
      {showRing && <ChargeRing storyRef={storyRef} />}
      <MapPin position={MAP_PIN} />
    </>
  );
}
