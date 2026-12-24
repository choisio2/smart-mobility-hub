/** 3D를 띄우지 못해도(WebGL 미지원, 파일 로딩 실패) 나머지 화면은 남도록 오류를 막는다. fallback: 대신 보여줄 내용 */
import { Component } from "react";

export default class ThreeBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
