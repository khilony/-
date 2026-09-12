import json
import logging
import os
from typing import Dict, Any, List
from dataclasses import dataclass


@dataclass
class ReverseConfig:
    """反向工程配置管理类"""
    
    def __init__(self, config_file: str = "reverse.config.json"):
        self.config_file = config_file
        self.config = self._load_config()
        self._setup_logging()
    
    def _load_config(self) -> Dict[str, Any]:
        """加载配置文件"""
        if not os.path.exists(self.config_file):
            raise FileNotFoundError(f"配置文件不存在: {self.config_file}")
        
        with open(self.config_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    def _setup_logging(self):
        """设置日志"""
        log_config = self.config.get('logging', {})
        if log_config.get('enabled', True):
            log_level = getattr(logging, log_config.get('level', 'INFO'))
            log_format = log_config.get('format', '%(asctime)s - %(levelname)s - %(message)s')
            
            handlers = []
            if log_config.get('console', True):
                handlers.append(logging.StreamHandler())
            
            if log_config.get('file'):
                handlers.append(logging.FileHandler(log_config['file'], encoding='utf-8'))
            
            logging.basicConfig(
                level=log_level,
                format=log_format,
                handlers=handlers
            )
    
    def get_target(self, target_name: str) -> Dict[str, Any]:
        """获取特定目标的配置"""
        targets = self.config.get('targets', [])
        for target in targets:
            if target.get('name') == target_name and target.get('enabled', True):
                return target
        return None
    
    def get_all_targets(self) -> List[Dict[str, Any]]:
        """获取所有启用的目标"""
        return [t for t in self.config.get('targets', []) if t.get('enabled', True)]
    
    def get_headers(self, target_name: str) -> Dict[str, str]:
        """获取目标的请求头"""
        target = self.get_target(target_name)
        if target:
            return target.get('headers', {})
        return {}
    
    def get_proxy(self) -> Dict[str, Any]:
        """获取代理配置"""
        proxy_config = self.config.get('proxy', {})
        if not proxy_config.get('enabled', False):
            return None
        
        protocol = proxy_config.get('protocol', 'http')
        host = proxy_config.get('host')
        port = proxy_config.get('port')
        
        proxy_url = f"{protocol}://{host}:{port}"
        
        if proxy_config.get('auth', {}).get('enabled', False):
            username = proxy_config['auth'].get('username')
            password = proxy_config['auth'].get('password')
            proxy_url = f"{protocol}://{username}:{password}@{host}:{port}"
        
        return {
            'http': proxy_url,
            'https': proxy_url
        }
    
    def get_request_config(self) -> Dict[str, Any]:
        """获取请求配置"""
        return self.config.get('request', {})
    
    def get_extractors(self, target_name: str) -> List[Dict[str, Any]]:
        """获取目标的提取器配置"""
        target = self.get_target(target_name)
        if target:
            return target.get('extractors', [])
        return []
    
    def get_js_file(self, target_name: str) -> str:
        """获取目标的JS文件"""
        target = self.get_target(target_name)
        if target:
            return target.get('jsFile')
        return None
    
    def get_js_functions(self, target_name: str) -> Dict[str, str]:
        """获取目标的JS函数配置"""
        target = self.get_target(target_name)
        if target:
            return target.get('jsFunction', {})
        return {}
    
    def get_output_config(self) -> Dict[str, Any]:
        """获取输出配置"""
        return self.config.get('output', {})
    
    def save_result(self, data: Dict[str, Any], target_name: str):
        """保存结果"""
        output_config = self.get_output_config()
        output_dir = output_config.get('outputDir', './output')
        file_prefix = output_config.get('filePrefix', 'reverse_result_')
        
        if not os.path.exists(output_dir):
            os.makedirs(output_dir, exist_ok=True)
        
        filename = f"{output_dir}/{file_prefix}{target_name}.json"
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2 if output_config.get('prettyPrint') else None)
        
        logging.info(f"结果已保存到: {filename}")
        return filename


if __name__ == '__main__':
    # 使用示例
    config = ReverseConfig()
    
    # 获取所有目标
    targets = config.get_all_targets()
    print(f"已启用的目标数: {len(targets)}")
    
    # 获取特定目标
    target = config.get_target('ouyeel')
    if target:
        print(f"\n目标: {target['name']}")
        print(f"URL: {target['url']}")
        print(f"JS文件: {target['jsFile']}")
