/** 3D를 띄우지 못해도(WebGL 미지원, 파일 로딩 실패) 제목과 버튼은 남도록 오류를 막는다. */
import { Component } from "react";

export default class Hero3DBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
